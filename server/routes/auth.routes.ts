import express from "express";
import { login, signUp } from "../controllers/auth.controller.ts";
import UserAuthMiddleware from "../middlewares/auth.middleware.ts";

const router = express.Router();

router.post("/signup",signUp)
router.post("/login",login)
// router.delete("/:id",)
export default router;