import { createUser, nameExist , mailExist, UserModel, idExist } from "../models/user.model.ts";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";``
import jwt from "jsonwebtoken";
import { logger } from "../logger.ts";
import mongoose from "mongoose";
import { success } from "zod";


export const signUp = async(req:Request,res:Response)=>{
    const {name, pass , email}  = req.body;
    const existingName= await nameExist(name);
    if(existingName){
        return res.status(401).json({
            "message":"Username already exist"
        })
    }
    const existingMail= await mailExist(email);
    if(existingMail){
        return res.status(401).json({
            "message":"Mail id already exist"
        })
    }
    const password = await bcrypt.hash(pass, 5);
    const user = await createUser({name,email,password});
    const token = jwt.sign(
        { user_id: user?._id, username: user?.name, name: user?.name, email: user?.email },
        process.env.JWT_SECRET as string
    );
    logger.info(`Information about login user_id: ${user?._id} username: ${user?.name}, name: ${user?.name}, email: ${user?.email},`)

    return res.status(201).json({
        success: true,
        message: "User created successfully",
        token,
    });
}

export const login = async(req:Request,res:Response)=>{
    const {email,pass}=req.body;
    const existing = await UserModel.find({email});
    const check = await bcrypt.compare(pass,existing[0]?.password as string);
    if(!check){
        return res.status(401).json({
            "message":"Invalid credentials"
        })
    }
    const token = jwt.sign({
        user_id: existing[0]?._id,
        username: existing[0]?.name,
        name: existing[0]?.name,
        email: existing[0]?.email,
    },process.env.JWT_SECRET as string);
    res.json({
        token,
        msg:"You have signed up successfully"
    })
}

export const updateUser = async(req:Request , res:Response) =>{
    logger.info("Request Reached here")
    const {name , email ,userId} = req.body;
    const _id = new mongoose.Types.ObjectId(userId);
    const existing = await UserModel.findById({_id});
    if (!existing) {
        logger.error("No User exist here")
        return res.status(404).json({
        success: false,
        message: "User does not exist."
        });
    }
    const existingName = await UserModel.findOne({name});
    logger.info(existingName)
    logger.info("Control reach here")
    if(existingName){
        return res.status(409).json({
            success:false,
            message:"Name already exist"
        })
    }
 const updateUser =await UserModel.findByIdAndUpdate(_id,{
    name,
    email
 },{
    new:true,
    runValidators:true
 });
logger.info("Updated user")
 if(!updateUser){
    res.status(404).json(
        {
            success:false,
            message:"User Does'nt exist"
        }
    )
 }
 res.json({
    success:true,
    message:"User updated Successfully"
 })
}
export const deleteUser = (req:Request , res:Response) =>{
    const {id} =   req.params;

    // const existingId = await idExist(id as string);

    // if(existingId){

        // try{
        // }
        //     await BoardModel.deletMany({id});
        //     await deleteTaskAll(id  as string);
        //     await deleteChatTabAll(id  as string);
             
        // }
    // }
    //check it existing if yes then delete 
    // then resposnese status 200
    //if not exist then return status code with error  user id not exist along with all his data 


}