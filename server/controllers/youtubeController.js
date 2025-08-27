import axios from "axios";
import youtubeSummaryModel from "../models/youtubeSummaryModel.js";
export const generateYoutubeSummary = async (req, res) => {
  const {
    youtubeUrl,
    summaryWords = 150,
    summaryLevel = "beginner",
    transcript,
  } = req.body;
  const userId = req.userId;

  if (!youtubeUrl || !transcript) {
    return res.status(400).json({
      success: false,
      message: "YouTube URL and transcript are required",
    });
  }

  try {
    const existingSummary = await youtubeSummaryModel.findOne({
      youtubeUrl,
      summaryWords,
      summaryLevel,
    });

    if (existingSummary) {
      return res.status(200).json({
        success: true,
        message: "Fetched from database",
        summary: existingSummary.summary,
        summaryId: existingSummary._id,
      });
    }

    const prompt = `
      Please summarize the key points of this transcript in around **${summaryWords} words**
      and explain it at a **${summaryLevel} level**.

      Transcript:
      ${transcript}
    `;

    const geminiResponse = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const summary =
      geminiResponse.data.candidates[0].content.parts[0].text || "";

    const newSummary = await youtubeSummaryModel.create({
      userId: userId || null,
      youtubeUrl,
      summary,
      summaryLevel,
      summaryWords,
    });

    return res.status(200).json({
      success: true,
      message: "Summary generated successfully",
      summary,
      summaryId: newSummary._id,
    });
  } catch (error) {
    console.error("Error generating YouTube summary:", error.message);
    if (error.response) {
      console.error("API Response Data:", error.response.data);
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};
