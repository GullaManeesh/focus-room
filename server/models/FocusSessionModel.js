import mongoose from "mongoose";

const FocusSessionSchema = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  durationInSeconds: { type: Number, required: true },
});

const FocusModel = mongoose.model("FocusedTime", FocusSessionSchema);
export default FocusModel;
