import express from "express";
import { login, signUp, updateUser } from "../controllers/auth.controller.ts";
import UserAuthMiddleware from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.post("/signup",signUp)
router.post("/login",login)
router.patch("/update",UserAuthMiddleware,updateUser)
// router.delete("/:id",)
export default router;