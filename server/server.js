import express, { json } from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/mongodb.js";
import authRouter from "./routes/authRoutes.js";
import userRouter from "./routes/userRouter.js";
import focusRouter from "./routes/fousedTimeRoutes.js";
import chatgptRouter from "./routes/chatgptRoutes.js";
import youtubeRouter from "./routes/youtubeRouter.js";

dotenv.config();

connectDB();
const app = express();
const port = process.env.PORT;

const allowedOrigins = ["http://localhost:5173"];

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
//api endpoints
app.get("/", (req, res) => {
  res.send("hello");
});

app.use("/api/auth", authRouter);

app.use("/api/user", userRouter);

app.use("/api/focus", focusRouter);

app.use("/api/chatgpt", chatgptRouter);

app.use("/api/youtube", youtubeRouter);

app.listen(port, () => {
  console.log(`server is running on http://localhost:${port}`);
});
