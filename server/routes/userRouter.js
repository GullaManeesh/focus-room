import { getUserData } from "../controllers/userController.js";
import userAuth from "../middlewares/userAuth.js";
import express from "express";

const userRouter = express.Router();

userRouter.get("/getData", userAuth, getUserData);

export default userRouter;
