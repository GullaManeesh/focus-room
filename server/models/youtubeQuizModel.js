import mongoose from "mongoose";

const youtubeQuizSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    youtubeUrl: { type: String, required: true },
    summary: {
      type: String,
      required: true,
    },
    quiz: [
      {
        question: { type: String, required: true },
        options: [String], // Optional, only for MCQs
        answer: { type: String, required: true },
      },
    ],
  },
  { timestamps: true }
);

const youtubeQuizModel = mongoose.model("YouTubeQuiz", youtubeQuizSchema);
export default youtubeQuizModel;
