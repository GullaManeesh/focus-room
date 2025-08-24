import mongoose, { mongo } from "mongoose";

const userSchema = mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },

  resetOtp: {
    type: String,
    default: "",
  },
  resetOtpExpiredAt: {
    type: Number,
    default: 0,
  },
});

const userModel = mongoose.model.user || mongoose.model("User", userSchema);

export default userModel;
