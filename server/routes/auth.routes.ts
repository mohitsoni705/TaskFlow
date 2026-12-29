import express from "express";
import { login, updateUser, requestEmailChange, verifyEmailChange } from "../controllers/auth.controller.ts";
import { signUp, resendSignupOtp, verifySignupOtp } from "../controllers/signup.controller.ts";
import { deleteAccount } from "../controllers/account.controller.ts";
import UserAuthMiddleware from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.post("/signup", signUp);
router.post("/signup/verify", verifySignupOtp);
router.post("/signup/resend", resendSignupOtp);
router.post("/login", login);
router.patch("/update", UserAuthMiddleware, updateUser);
router.post("/email-change/request", UserAuthMiddleware, requestEmailChange);
router.post("/email-change/verify", UserAuthMiddleware, verifyEmailChange);
router.delete("/account", UserAuthMiddleware, deleteAccount);
export default router;
