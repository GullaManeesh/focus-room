import express from "express";
import { FocusedTime } from "../controllers/focusedTimeControllers.js";

const focusRouter = express.Router();

focusRouter.post("/focusedTime", FocusedTime);

export default focusRouter;
