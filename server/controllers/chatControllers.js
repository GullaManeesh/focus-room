import dotenv from "dotenv";
dotenv.config();
import OpenAI from "openai";
import chatHistoryModel from "../models/chatHistoryModel.js";
import youtubeQuizModel from "../models/youtubeQuizModel.js";
import { extractVideoId, getYouTubeTranscript } from "../utils/youtubeUtils.js";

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

export const summarizeYouTubeVideo = async (req, res) => {
  try {
    const { url } = req.body;
    const userId = req.userId;

    if (!userId || !url) {
      return res.status(400).json({
        error: "Validation failed",
        details: "User ID and YouTube URL are required",
      });
    }

    const videoId = extractVideoId(url);
    if (!videoId) {
      return res.status(400).json({
        error: "Invalid URL",
        details: "Could not extract video ID from URL",
      });
    }

    let transcript = "";
    let timestamps = [];
    try {
      const transcriptItems = await getYouTubeTranscript(url);
      transcript = transcriptItems.map((item) => item.text).join(" ");
      timestamps = transcriptItems.map((item) => ({
        text: item.text,
        offset: item.offset,
      }));
    } catch (transcriptError) {
      console.warn("Transcript unavailable:", transcriptError);
    }

    const prompt = transcript
      ? createPromptWithTranscript(url, transcript)
      : createPromptWithoutTranscript(url);

    const response = await openai.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an expert at summarizing videos and creating educational quizzes.",
        },
        { role: "user", content: prompt },
      ],

      model: "openai/gpt-4o-mini",
      temperature: 0.5,
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content);

    const youtubeQuiz = new youtubeQuizModel({
      userId,
      youtubeUrl: url,
      videoId,
      summary: result.summary,
      quiz: result.quiz,
      usedTranscript: !!transcript,
      timestamps: transcript ? timestamps : undefined,
    });

    await youtubeQuiz.save();

    res.json({
      summary: result.summary,
      quiz: result.quiz,
      quizId: youtubeQuiz._id,
      usedTranscript: !!transcript,
      videoId,
    });
  } catch (error) {
    console.error("YouTube summarization error:", error);
    res.status(500).json({
      error: "Video processing failed",
      details: process.env.NODE_ENV === "development" ? error.message : null,
    });
  }
};

export const getYouTubeSummary = async (req, res) => {
  try {
    const { quizId } = req.params;

    if (!quizId) {
      return res.status(400).json({
        error: "Validation failed",
        details: "Quiz ID is required",
      });
    }

    const quiz = await youtubeQuizModel.findById(quizId);
    if (!quiz) {
      return res.status(404).json({
        error: "Not found",
        details: "Quiz summary not found",
      });
    }

    res.json({
      summary: quiz.summary,
      quiz: quiz.quiz,
      videoId: quiz.videoId,
      timestamps: quiz.timestamps,
    });
  } catch (error) {
    console.error("Error fetching YouTube summary:", error);
    res.status(500).json({
      error: "Failed to fetch summary",
      details: process.env.NODE_ENV === "development" ? error.message : null,
    });
  }
};

function createPromptWithTranscript(url, transcript) {
  return `
  Below is the transcript from YouTube video (${url}):
  
  === TRANSCRIPT ===
  ${transcript.substring(0, 12000)}${
    transcript.length > 12000 ? "\n[...truncated]" : ""
  }
  === END ===

  Please:
  1. Generate a 200-word summary with key points
  2. Create 5 quiz questions (3 MCQs, 2 short answer)
  3. For MCQs provide 4 options and mark correct answer
  4. Include relevant timestamps if available

  Respond with valid JSON format:
  {
    "summary": "",
    "quiz": [
      {
        "question": "",
        "options": [],
        "answer": "",
        "timestamp": ""
      }
    ]
  }

  Respond ONLY with valid JSON.
  `;
}

function createPromptWithoutTranscript(url) {
  return `
  Analyze this YouTube video: ${url}
  
  Please provide:
  1. A 150-word general summary
  2. 3 basic quiz questions
  3. Note if information is uncertain

  Respond with valid JSON format:
  {
    "summary": "",
    "quiz": [
      {
        "question": "",
        "answer": ""
      }
    ],
    "confidence_note": ""
  }`;
}
