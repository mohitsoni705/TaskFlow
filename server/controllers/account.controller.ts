import type { Request, Response } from "express";
import mongoose from "mongoose";
import { BoardModel } from "../models/board.model.ts";
import { ChatbotModel } from "../models/chatbot.model.ts";
import { ChatTabModel } from "../models/chattab.model.ts";
import { UserModel } from "../models/user.model.ts";
import { TaskModel } from "../models/task.model.ts";

export const deleteAccount = async (req: Request, res: Response) => {
  const userId = req.userId;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    return res.status(401).json({ success: false, message: "You are not logged in." });
  }

  const session = await mongoose.startSession();
  try {
    let accountFound = false;
    await session.withTransaction(async () => {
      const user = await UserModel.findById(userId).session(session);
      if (!user) return;
      accountFound = true;

      await ChatbotModel.deleteMany({ owner: user._id }, { session });
      await ChatTabModel.deleteMany({ owner: user._id }, { session });
      await TaskModel.deleteMany({ owner: user._id }, { session });
      await BoardModel.deleteMany({ owner: user._id }, { session });
      await UserModel.deleteOne({ _id: user._id }, { session });
    });

    if (!accountFound) {
      return res.status(404).json({ success: false, message: "Account not found." });
    }
    return res.json({ success: true, message: "Your account and its data were deleted." });
  } finally {
    await session.endSession();
  }
};
