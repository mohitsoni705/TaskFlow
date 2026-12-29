import { nameExist, mailExist, UserModel } from "../models/user.model.ts";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { logger } from "../logger.ts";
import mongoose from "mongoose";
import { sendEmailChangeOtp } from "../services/email.service.ts";
import { generateOTP } from "../utils/generateotp.ts";
import { hashOtp } from "../utils/otp.ts";
import { createSessionToken } from "../utils/authToken.ts";


export const login = async(req:Request,res:Response)=>{
    const {email,pass}=req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (!existing || !(await bcrypt.compare(pass, existing.password))) {
        return res.status(401).json({
            "message":"Invalid credentials"
        })
    }
    if (existing.isEmailVerified === false) {
        return res.status(403).json({ success: false, verificationRequired: true, email: existing.email, message: "Verify your email before signing in." });
    }
    res.json({
        token: createSessionToken(existing),
        msg:"You have signed up successfully"
    })
}

export const updateUser = async(req:Request , res:Response) =>{
    const { name } = req.body;
    const userId = req.userId;
    if (!userId || !mongoose.isValidObjectId(userId)) {
        return res.status(401).json({ success: false, message: "You are not logged in." });
    }
    const normalizedName = typeof name === "string" ? name.trim() : "";
    if (!normalizedName) {
        return res.status(400).json({ success: false, message: "Name is required." });
    }
    const existing = await UserModel.findById(userId);
    if (!existing) {
        logger.error("No User exist here")
        return res.status(404).json({
        success: false,
        message: "User does not exist."
        });
    }
    const existingName = await UserModel.findOne({ name: normalizedName, _id: { $ne: userId } });
    if(existingName){
        return res.status(409).json({
            success:false,
            message:"Name already exist"
        })
    }
 const updatedUser = await UserModel.findByIdAndUpdate(userId,{
    name: normalizedName,
 },{
    new:true,
    runValidators:true
 });
 if(!updatedUser){
    return res.status(404).json(
        {
            success:false,
            message:"User Does'nt exist"
        }
    )
 }
 res.json({
    success:true,
    message:"User updated successfully",
    user: { name: updatedUser.name, email: updatedUser.email }
 })
}

const clearEmailChangeOtp = (user: InstanceType<typeof UserModel>) => {
    user.emailChangePendingEmail = undefined;
    user.emailChangeOtpHash = undefined;
    user.emailChangeOtpExpiresAt = undefined;
    user.emailChangeOtpSentAt = undefined;
    user.emailChangeOtpAttempts = 0;
};

export const requestEmailChange = async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User does not exist." });

    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: "Enter a valid email address." });
    }
    if (email === user.email.toLowerCase()) {
        return res.status(400).json({ success: false, message: "That is already your current email address." });
    }
    if (await UserModel.exists({ email, _id: { $ne: user._id } })) {
        return res.status(409).json({ success: false, message: "An account with that email already exists." });
    }
    if (user.emailChangeOtpSentAt && Date.now() - user.emailChangeOtpSentAt.getTime() < 60_000) {
        return res.status(429).json({ success: false, message: "Please wait a minute before requesting another code." });
    }

    const otp = generateOTP();
    user.emailChangePendingEmail = email;
    user.emailChangeOtpHash = hashOtp(otp);
    user.emailChangeOtpExpiresAt = new Date(Date.now() + 10 * 60_000);
    user.emailChangeOtpSentAt = new Date();
    user.emailChangeOtpAttempts = 0;
    await user.save();

    try {
        await sendEmailChangeOtp(email, otp);
    } catch (error) {
        clearEmailChangeOtp(user);
        await user.save();
        logger.error("Failed to send email change OTP", error);
        return res.status(503).json({ success: false, message: "Could not send the verification email. Check mail server configuration and try again." });
    }

    return res.json({ success: true, message: "Verification code sent. It expires in 10 minutes." });
};

export const verifyEmailChange = async (req: Request, res: Response) => {
    const user = await UserModel.findById(req.userId);
    if (!user) return res.status(404).json({ success: false, message: "User does not exist." });

    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    if (!/^\d{6}$/.test(otp) || !user.emailChangeOtpHash || !user.emailChangePendingEmail || !user.emailChangeOtpExpiresAt) {
        return res.status(400).json({ success: false, message: "Request a verification code first." });
    }
    if (user.emailChangeOtpExpiresAt.getTime() <= Date.now()) {
        clearEmailChangeOtp(user);
        await user.save();
        return res.status(400).json({ success: false, message: "That code has expired. Request a new one." });
    }
    if ((user.emailChangeOtpAttempts ?? 0) >= 5) {
        clearEmailChangeOtp(user);
        await user.save();
        return res.status(429).json({ success: false, message: "Too many incorrect codes. Request a new one." });
    }
    if (hashOtp(otp) !== user.emailChangeOtpHash) {
        user.emailChangeOtpAttempts = (user.emailChangeOtpAttempts ?? 0) + 1;
        await user.save();
        return res.status(400).json({ success: false, message: "The verification code is incorrect." });
    }

    const email = user.emailChangePendingEmail;
    if (await UserModel.exists({ email, _id: { $ne: user._id } })) {
        clearEmailChangeOtp(user);
        await user.save();
        return res.status(409).json({ success: false, message: "An account with that email already exists." });
    }

    user.email = email;
    clearEmailChangeOtp(user);
    try {
        await user.save();
    } catch (error: any) {
        if (error?.code === 11000) {
            clearEmailChangeOtp(user);
            await user.save();
            return res.status(409).json({ success: false, message: "An account with that email already exists." });
        }
        throw error;
    }
    const token = jwt.sign(
        { user_id: user._id, username: user.name, name: user.name, email: user.email },
        process.env.JWT_SECRET as string,
    );
    return res.json({ success: true, message: "Email address updated successfully.", email: user.email, token });
};
