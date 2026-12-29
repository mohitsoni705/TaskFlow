import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { logger } from "../logger.ts";
import { mailExist, nameExist, UserModel } from "../models/user.model.ts";
import { PendingSignupModel } from "../models/pendingSignup.model.ts";
import { sendSignupOtp } from "../services/email.service.ts";
import { generateOTP } from "../utils/generateotp.ts";
import { hashOtp } from "../utils/otp.ts";
import { createSessionToken } from "../utils/authToken.ts";

const OTP_TTL_MS = 10 * 60_000;
const PENDING_SIGNUP_TTL_MS = 24 * 60 * 60_000;
const RESEND_WAIT_MS = 60_000;
const MAX_OTP_ATTEMPTS = 5;

class SignupVerificationError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const sendSignupCode = async (pendingSignup: InstanceType<typeof PendingSignupModel>) => {
  if (pendingSignup.otpSentAt && Date.now() - pendingSignup.otpSentAt.getTime() < RESEND_WAIT_MS) {
    return { status: 429, message: "Please wait a minute before requesting another code." };
  }

  const otp = generateOTP();
  try {
    const delivery = await sendSignupOtp(pendingSignup.email, otp);
    logger.info(`Signup verification email accepted by SMTP (message ${delivery.messageId})`);
  } catch (error) {
    logger.error("Failed to send signup OTP", error);
    return { status: 503, message: "Could not send the verification email. Check mail server configuration and try again." };
  }

  pendingSignup.otpHash = hashOtp(otp);
  pendingSignup.otpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
  pendingSignup.otpSentAt = new Date();
  pendingSignup.otpAttempts = 0;
  pendingSignup.expiresAt = new Date(Date.now() + PENDING_SIGNUP_TTL_MS);
  await pendingSignup.save();
  return null;
};

const clearSignupCode = async (pendingSignup: InstanceType<typeof PendingSignupModel>) => {
  pendingSignup.otpHash = undefined;
  pendingSignup.otpExpiresAt = undefined;
  pendingSignup.otpAttempts = 0;
  await pendingSignup.save();
};

export const signUp = async (req: Request, res: Response) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim().toLowerCase() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const pass = typeof req.body.pass === "string" ? req.body.pass : "";
  if (!name || !pass || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: "Enter a valid name, email, and password." });
  }
  if (await mailExist(email)) {
    return res.status(409).json({ success: false, message: "An account with that email already exists." });
  }

  const existingPendingSignup = await PendingSignupModel.findOne({ email });
  if (existingPendingSignup) {
    if (existingPendingSignup.name !== name) {
      if (await nameExist(name)) {
        return res.status(409).json({ success: false, message: "Username already exists." });
      }
      existingPendingSignup.name = name;
      existingPendingSignup.password = await bcrypt.hash(pass, 10);
      await existingPendingSignup.save();
    }
    const result = await sendSignupCode(existingPendingSignup);
    if (result?.status === 429) {
      return res.json({ success: true, verificationRequired: true, email, message: result.message });
    }
    if (result) return res.status(result.status).json({ success: false, message: result.message });
    return res.json({ success: true, verificationRequired: true, email, message: "A verification code was sent to this email." });
  }

  if (await nameExist(name)) {
    return res.status(409).json({ success: false, message: "Username already exists." });
  }

  const pendingSignup = await PendingSignupModel.create({
    name,
    email,
    password: await bcrypt.hash(pass, 10),
    otpAttempts: 0,
    expiresAt: new Date(Date.now() + PENDING_SIGNUP_TTL_MS),
  });
  const result = await sendSignupCode(pendingSignup);
  if (result) {
    await pendingSignup.deleteOne();
    return res.status(result.status).json({ success: false, message: result.message });
  }

  return res.status(201).json({
    success: true,
    verificationRequired: true,
    email,
    message: "A verification code was sent to your email. Enter it to activate your account.",
  });
};

export const resendSignupOtp = async (req: Request, res: Response) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const pendingSignup = await PendingSignupModel.findOne({ email });
  if (!pendingSignup) {
    return res.status(404).json({ success: false, message: "No pending signup was found for that email." });
  }

  const result = await sendSignupCode(pendingSignup);
  if (result) return res.status(result.status).json({ success: false, message: result.message });
  return res.json({ success: true, message: "A new verification code was sent." });
};

export const verifySignupOtp = async (req: Request, res: Response) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
  const pendingSignup = await PendingSignupModel.findOne({ email });
  if (!pendingSignup) {
    return res.status(404).json({ success: false, message: "No pending signup was found for that email. Please sign up again." });
  }
  if (!/^\d{6}$/.test(otp) || !pendingSignup.otpHash || !pendingSignup.otpExpiresAt) {
    return res.status(400).json({ success: false, message: "Request a verification code first." });
  }
  if (pendingSignup.otpExpiresAt.getTime() <= Date.now()) {
    await clearSignupCode(pendingSignup);
    return res.status(400).json({ success: false, message: "That code has expired. Request a new one." });
  }
  if ((pendingSignup.otpAttempts ?? 0) >= MAX_OTP_ATTEMPTS) {
    await clearSignupCode(pendingSignup);
    return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new one." });
  }
  if (hashOtp(otp) !== pendingSignup.otpHash) {
    pendingSignup.otpAttempts = (pendingSignup.otpAttempts ?? 0) + 1;
    if (pendingSignup.otpAttempts >= MAX_OTP_ATTEMPTS) {
      await clearSignupCode(pendingSignup);
      return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new one." });
    }
    await pendingSignup.save();
    return res.status(400).json({ success: false, message: "The verification code is incorrect." });
  }

  const session = await mongoose.startSession();
  let verifiedUser: InstanceType<typeof UserModel> | null = null;
  try {
    await session.withTransaction(async () => {
      const currentPending = await PendingSignupModel.findById(pendingSignup._id).session(session);
      if (!currentPending?.otpHash || currentPending.otpHash !== hashOtp(otp)) {
        throw new SignupVerificationError(400, "Verification code is no longer valid. Request a new one.");
      }
      if (!currentPending.otpExpiresAt || currentPending.otpExpiresAt.getTime() <= Date.now()) {
        throw new SignupVerificationError(400, "That code has expired. Request a new one.");
      }
      if (await UserModel.exists({ email: currentPending.email }).session(session)) {
        throw new SignupVerificationError(409, "An account with that email already exists. Please sign in.");
      }
      if (await UserModel.exists({ name: currentPending.name }).session(session)) {
        throw new SignupVerificationError(409, "That username has since been taken. Please sign up again with another name.");
      }

      const [createdUser] = await UserModel.create([{
        name: currentPending.name,
        email: currentPending.email,
        password: currentPending.password,
        isEmailVerified: true,
      }], { session });
      if (!createdUser) throw new Error("User creation returned no document.");
      verifiedUser = createdUser;
      await PendingSignupModel.deleteOne({ _id: currentPending._id }, { session });
    });
  } catch (error: any) {
    if (error instanceof SignupVerificationError) {
      return res.status(error.status).json({ success: false, message: error.message });
    }
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "That email or username was just registered. Please sign in." });
    }
    throw error;
  } finally {
    await session.endSession();
  }

  if (!verifiedUser) {
    return res.status(500).json({ success: false, message: "Could not complete signup. Please try again." });
  }
  return res.json({ success: true, message: "Email verified successfully.", token: createSessionToken(verifiedUser) });
};
