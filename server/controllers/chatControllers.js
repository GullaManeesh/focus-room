import dotenv from "dotenv";
dotenv.config();
import OpenAI from "openai";
import chatHistoryModel from "../models/chatHistoryModel.js";

const openai = new OpenAI({
  baseURL: "https://models.github.ai/inference",
  apiKey: process.env.GITHUB_TOKEN,
});

export const chatWithGPT = async (req, res) => {
  try {
    const { message } = req.body;
    const userId = req.userId;

    const cleanMessage = message?.trim();
    if (!userId || !cleanMessage) {
      return res.status(400).json({
        error: "Validation failed",
        details: "User ID and message are required",
      });
    }

    let chatHistory = await chatHistoryModel.findOne({ userId });
    if (!chatHistory) {
      chatHistory = new chatHistoryModel({ userId, messages: [] });
    }

    chatHistory.messages.push({
      role: "user",
      content: cleanMessage,
      timestamp: new Date(),
    });

    const recentMessages = chatHistory.messages.slice(-10);

    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a helpful and knowledgeable assistant.",
        },
        ...recentMessages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const aiResponse = response.choices[0].message.content;

    chatHistory.messages.push({
      role: "assistant",
      content: aiResponse,
      timestamp: new Date(),
    });

    await chatHistory.save();

    res.json({
      response: aiResponse,
      history: chatHistory.messages,
    });
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({
      error: "Chat processing failed",
      details: process.env.NODE_ENV === "development" ? error.message : null,
    });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(400).json({
        error: "Validation failed",
        details: "User ID is required",
      });
    }

    const chatHistory = await chatHistoryModel.findOne({ userId });

    res.json({
      messages: chatHistory?.messages || [],
    });
  } catch (error) {
    console.error("Error fetching chat history:", error);
    res.status(500).json({
      error: "Failed to fetch chat history",
      details: process.env.NODE_ENV === "development" ? error.message : null,
    });
  }
};
