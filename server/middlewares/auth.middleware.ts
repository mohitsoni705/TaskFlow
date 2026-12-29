import type { NextFunction, Request,Response } from "express"
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { UserModel } from "../models/user.model.ts";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
      };
      userId?: string;
    }
  }
}
const UserAuthMiddleware =async(req:Request,res:Response,next:NextFunction)=>{
    const JWT_SECRET = process.env.JWT_SECRET as string;
    const header = req.headers["authorization"];

    if(!header){
        res.status(401).json({
            "message":"No header",
        })
        return
    }
    const token = header;
    try{
        const decoded = jwt.verify(token as string , JWT_SECRET)
        const userId = (decoded as jwt.JwtPayload).user_id as string | undefined;
        if (!userId || !mongoose.isValidObjectId(userId) || !await UserModel.exists({ _id: userId })) {
            return res.status(401).json({ message: "Account not found. Please sign in again." });
        }
        req.userId = userId;
        next();
    }catch (err) {
        return res.status(403).json({
            message: "You are not logged in",
            error:err,
            tokens:header
        });
    }
}
export default UserAuthMiddleware;
