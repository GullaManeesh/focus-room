import express from "express";
import { generateYoutubeSummary } from "../controllers/youtubeController.js";
import userAuth from "../middlewares/userAuth.js";

const youtubeRouter = express.Router();

youtubeRouter.post("/yt-summary", userAuth, generateYoutubeSummary);

export default youtubeRouter;
