import userModel from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transporter from "../config/nodeMailer.js";
//register
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({
      success: false,
      message: "Please fill in all fields",
    });
  }

  let createdUser;
  try {
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      return res.json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    createdUser = new userModel({ name, email, password: hashPassword });
    await createdUser.save();

    const token = jwt.sign({ id: createdUser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("authToken", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Welcome to our platform",
      text: `Hello ${name}, welcome to our platform. registered with ${email}`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      message: "User created successfully",
      user: createdUser,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error logging in user",
      user: createdUser,
    });
  }
};

//login
export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({
      success: false,
      message: "Please fill in all fields",
    });
  }
  try {
    const userExists = await userModel.findOne({ email });

    if (!userExists) {
      return res.json({
        success: false,
        message: "User does not exist please signup",
      });
    }

    const matchPassword = await bcrypt.compare(password, userExists.password);

    if (!matchPassword) {
      return res.json({
        success: false,
        message: "Invalid password",
      });
    }

    const token = jwt.sign({ id: userExists._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.cookie("authToken", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });

    return res.json({
      success: true,
      message: "Logged in successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error logging in user",
    });
  }
};

//logout
export const logout = async (req, res) => {
  try {
    const token = req.cookies.authToken;
    res.clearCookie("authToken", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });

    return res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error logging out user",
    });
  }
};

//user is authenticated or not
export const isUserAuthenticated = async (req, res) => {
  try {
    return res.json({
      success: true,
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error checking user authentication",
    });
  }
};

//password reset otp
export const sendResetOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.json({
      success: false,
      message: "Email is required",
    });
  }
  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.resetOtp = otp;
    user.resetOtpExpiredAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    await user.save();

    const mailOptions = {
      from: '"FOCUS ROOM" <gullamanish2045@gmail.com>',
      to: email,
      subject: "Reset Password",
      text: `Your OTP is ${otp} and it will expire in 7 days`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      success: true,
      message: "OTP sent to your email",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error sending OTP",
    });
  }
};

//verify reset password otp
export const verifyResetPassOtp = async (req, res) => {
  const { otp, email } = req.body;
  if (!email || !otp) {
    return res.json({
      success: false,
      message: "Invalid request",
    });
  }
  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    if (user.resetOtp === "" || otp !== user.resetOtp) {
      return res.json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (user.resetOtpExpiredAt < Date.now()) {
      return res.json({
        success: false,
        message: "OTP has expired",
      });
    }

    return res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error finding user",
    });
  }
};

//set new password
export const resetPassword = async (req, res) => {
  const { newPassword, email } = req.body;

  if (!newPassword || !email) {
    return res.json({
      success: false,
      message: "Please enter a new password",
    });
  }

  try {
    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    const hashPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashPassword;
    await user.save();

    return res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    return res.json({
      success: false,
      message: error.message || "Error verifying OTP",
    });
  }
};

export const googleAuth = async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res
      .status(400)
      .json({ message: "Please provide both name and email" });
  }
  try {
    const ExistingUser = await userModel.findOne({ email });
    if (ExistingUser) {
      const token = jwt.sign({ id: ExistingUser._id }, process.env.JWT_SECRET, {
        expiresIn: "7d",
      });
      res.cookie("authToken", token, {
        httpOnly: true,
        sameSite: "none",
        secure: true,
      });
      return res
        .status(201)
        .json({ success: true, message: "User already exists" });
    }
    const user = new userModel({ name, email, password: email });
    await user.save();
    // <--- Add this

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.cookie("authToken", token, {
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });
    return res
      .status(201)
      .json({ success: true, message: "User created successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
