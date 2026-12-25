import express from "express";
import UserAuthMiddleware from "../middlewares/auth.middleware.ts";
import aiRateLimit from "../middlewares/aiRateLimit.middleware.ts";
import { askAI, deleteChat, getChatMessages, getChats, suggestEstimate } from "../controllers/ai.controller.ts";

const router = express.Router();


router.post("/suggest", UserAuthMiddleware, aiRateLimit, suggestEstimate);
router.post("/ask-ai", UserAuthMiddleware, aiRateLimit, askAI);
router.get("/chats", UserAuthMiddleware, getChats);
router.get("/chats/:chatId", UserAuthMiddleware, getChatMessages);
router.delete("/chats/:chatId", UserAuthMiddleware, deleteChat);

export default router;
