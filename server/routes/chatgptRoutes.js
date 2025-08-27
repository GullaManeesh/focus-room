import express from "express";
import { chatWithGPT, getChatHistory } from "../controllers/chatControllers.js";
import userAuth from "../middlewares/userAuth.js";

const chatgptRouter = express.Router();

chatgptRouter.post("/chat-with-gpt", userAuth, chatWithGPT);
chatgptRouter.get("/chatgpt-history", userAuth, getChatHistory);

export default chatgptRouter;
