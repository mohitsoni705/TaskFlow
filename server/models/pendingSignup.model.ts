import { model, Schema } from "mongoose";

export interface IPendingSignup {
  name: string;
  email: string;
  password: string;
  otpHash?: string;
  otpExpiresAt?: Date;
  otpSentAt?: Date;
  otpAttempts: number;
  expiresAt: Date;
}

const pendingSignupSchema = new Schema<IPendingSignup>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  otpHash: { type: String, default: null },
  otpExpiresAt: { type: Date, default: null },
  otpSentAt: { type: Date, default: null },
  otpAttempts: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

export const PendingSignupModel = model<IPendingSignup>("PendingSignup", pendingSignupSchema);
