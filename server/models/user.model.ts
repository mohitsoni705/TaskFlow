import { model, Schema } from "mongoose";

export interface IUser{
    name:string,
    email:string,
    password:string,
    isEmailVerified?: boolean,
    emailChangePendingEmail?: string,
    emailChangeOtpHash?: string,
    emailChangeOtpExpiresAt?: Date,
    emailChangeOtpSentAt?: Date,
    emailChangeOtpAttempts?: number,
}

const userSchema = new Schema<IUser>(
  {
    name: String,
    email: {
      type: String,
      unique: true,
    },
    password: String,
    isEmailVerified: { type: Boolean, default: true },
    emailChangePendingEmail: { type: String, default: null },
    emailChangeOtpHash: { type: String, default: null },
    emailChangeOtpExpiresAt: { type: Date, default: null },
    emailChangeOtpSentAt: { type: Date, default: null },
    emailChangeOtpAttempts: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);


export const UserModel = model("User",userSchema);

export const nameExist=async(name:string) =>await UserModel.findOne({name});
export const mailExist = async(email:string)=>await UserModel.findOne({email});
