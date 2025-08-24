import express from "express";
import {
  googleAuth,
  isUserAuthenticated,
  login,
  logout,
  register,
  resetPassword,
  sendResetOtp,
  verifyResetPassOtp,
} from "../controllers/authControllers.js";
import userAuth from "../middlewares/userAuth.js";

const authRouter = express.Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", logout);

authRouter.post("/verify-reset-pass-otp", verifyResetPassOtp);
authRouter.get("/is-auth", userAuth, isUserAuthenticated);
authRouter.post("/send-reset-otp", sendResetOtp);
authRouter.post("/reset-password", resetPassword);
authRouter.post("/googleAuth", googleAuth);

export default authRouter;
