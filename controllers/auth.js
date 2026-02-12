import userModel from "../models/UserSchema.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { v4 as uuidv4} from "uuid";
import otpModel from "../models/otpSchema.js";

export const signupController = async (req, res) => {
  try {
    const { name, age, email, password } = req.body;

    if (!name || !age || !email || !password) {
      return res.status(400).json({ message: "All fields required", status: false });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
        status: false,
      });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists", status: false });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await userModel.create({
      name,
      age,
      email,
      password: hashedPassword,
      isVerified: false,
    });

    await otpModel.deleteMany({ email });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await otpModel.create({
      email,
      otp: hashedOtp,
      expiresAt: Date.now() + 10 * 60 * 1000, 
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.APP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "OTP Verification",
      html: `<h2>Your OTP is: ${otp}</h2><p>Valid for 10 minutes</p>`,
    });

    res.status(200).json({
      message: "Signup successful. OTP sent to email",
      status: true,
    });

  } catch (error) {
    res.status(500).json({ message: error.message, status: false });
  }
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.json({ message: "All fields required", status: false });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({ message: "Invalid credentials", status: false });
    }

    if (!user.isVerified) {
      return res.json({
        message: "Please verify your email first",
        status: false,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ message: "Invalid credentials", status: false });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.PRIVATE_KEY,
      { expiresIn: "24h" }
    );

    res.json({
      message: "Login successful",
      status: true,
      token,
      tokenType: "Bearer",
      user: {
        name: user.name,
        email: user.email,
      },
    });

  } catch (error) {
    res.json({ message: error.message, status: false });
  }
};

export const verifyOTPController = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        status: false,
        message: "Email & OTP required",
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        status: false,
        message: "User already verified",
      });
    }

    const otpRecord = await otpModel.findOne({
      email,
      isUsed: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        status: false,
        message: "Invalid or expired OTP",
      });
    }

    if (otpRecord.expiresAt < Date.now()) {
      await otpModel.deleteMany({ email });
      return res.status(400).json({
        status: false,
        message: "OTP expired",
      });
    }

    const isMatch = await bcrypt.compare(otp, otpRecord.otp);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "Invalid OTP",
      });
    }

    await userModel.updateOne(
      { email },
      { isVerified: true }
    );

    await otpModel.deleteMany({ email });

    res.status(200).json({
      status: true,
      message: "Email verified successfully",
    });

  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Server error",
    });
  }
};


export const restOTPController = async (req, res) => {
  try {
    const { email } = req.body;

    const recentOtp = await otpModel.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) }
    });

    if (recentOtp) {
      return res.json({
        message: "Please wait before requesting another OTP",
        status: false,
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await otpModel.create({ email, otp: hashedOtp });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.APP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Reset OTP",
      html: `<h2>Your OTP is: ${otp}</h2>`,
    });

    res.json({ message: "OTP resent", status: true });

  } catch (error) {
    res.json({ message: error.message, status: false });
  }
};

export const forgotPasswordController = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.json({
        message: "Email is required",
        status: false,
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.json({
        message: "User not found",
        status: false,
      });
    }

    // ⏳ 2 min rate limit
    const recentOtp = await otpModel.findOne({
      email,
      createdAt: { $gte: new Date(Date.now() - 2 * 60 * 1000) }
    });

    if (recentOtp) {
      return res.json({
        message: "Please wait before requesting OTP again",
        status: false,
      });
    }

    // 🔢 Secure OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await otpModel.create({
      email,
      otp: hashedOtp,
    });

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.APP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: "Password Reset OTP",
      html: `<h2>Your OTP is: ${otp}</h2><p>Valid for 10 minutes</p>`,
    });

    res.json({
      message: "OTP sent to email",
      status: true,
    });

  } catch (error) {
    res.json({
      message: error.message,
      status: false,
    });
  }
};

export const resetPasswordController = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.json({
        message: "All fields required",
        status: false,
      });
    }

    if (newPassword.length < 8) {
      return res.json({
        message: "Password must be at least 8 characters",
        status: false,
      });
    }

    const otpRecord = await otpModel.findOne({
      email,
      isUsed: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.json({
        message: "Invalid OTP",
        status: false,
      });
    }

    if (otpRecord.expiresAt < Date.now()) {
      return res.json({
        message: "OTP expired",
        status: false,
      });
    }

    const isOtpValid = await bcrypt.compare(otp, otpRecord.otp);
    if (!isOtpValid) {
      return res.json({
        message: "Invalid OTP",
        status: false,
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await userModel.findOneAndUpdate(
      { email },
      { password: hashedPassword }
    );

    otpRecord.isUsed = true;
    await otpRecord.save();

    res.json({
      message: "Password reset successfully",
      status: true,
    });

  } catch (error) {
    res.json({
      message: error.message,
      status: false,
    });
  }
};
