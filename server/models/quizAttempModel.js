import mongoose from "mongoose";

const QuizAttemptSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "YouTubeQuiz",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    score: { type: Number, required: true },
    answers: [
      {
        question: String,
        givenAnswer: String,
        isCorrect: Boolean,
      },
    ],
  },
  { timestamps: true }
);

const quizAttempModel = mongoose.model("QuizAttempt", QuizAttemptSchema);
