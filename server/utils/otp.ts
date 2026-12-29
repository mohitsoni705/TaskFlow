import { createHmac } from "node:crypto";

export const hashOtp = (otp: string) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured.");
  return createHmac("sha256", secret).update(otp).digest("hex");
};
