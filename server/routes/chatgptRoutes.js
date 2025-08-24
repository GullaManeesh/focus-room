import express from "express";
import {
  chatWithGPT,
  getChatHistory,
  getYouTubeSummary,
  summarizeYouTubeVideo,
} from "../controllers/chatControllers.js";
import userAuth from "../middlewares/userAuth.js";

const chatgptRouter = express.Router();

chatgptRouter.post("/chat-with-gpt", userAuth, chatWithGPT);
chatgptRouter.get("/chatgpt-history", userAuth, getChatHistory);
chatgptRouter.post("/yt-generator", userAuth, summarizeYouTubeVideo);
chatgptRouter.get("get-ytsummary", userAuth, getYouTubeSummary);

export default chatgptRouter;
