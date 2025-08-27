import mongoose from "mongoose";

const youtubeSummarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    youtubeUrl: { type: String, required: true },
    summary: { type: String, required: true },
    summaryLevel: { type: String, required: true },
    summaryWords: { type: Number, required: true },
  },
  { timestamps: true }
);

const youtubeSummaryModel = mongoose.model(
  "YouTubeSummary",
  youtubeSummarySchema
);
export default youtubeSummaryModel;
