import FocusModel from "../models/FocusSessionModel.js";

export const FocusedTime = async (req, res) => {
  try {
    const session = new FocusModel(req.body);

    const saved = await session.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ error: "Failed to save session", details: err });
  }
};
