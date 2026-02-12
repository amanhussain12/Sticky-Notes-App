import express from "express";
import User from "../models/UserSchema.js";
import bcrypt from "bcryptjs";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, (req, res) => {
  res.json({
    status: true,
    message: "Protected data",
    user: req.user,
  });
});

/* ====== 1. FORGET PASSWORD ====== */
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;

  const user = await UserSchema.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const otp = Math.floor(100000 + Math.random() * 900000);

  user.resetOtp = otp;
  user.otpExpiry = Date.now() + 5 * 60 * 1000; // 5 min
  await user.save();

  console.log("OTP:", otp); // abhi email nahi, sirf test

  res.json({ message: "OTP sent" });
});

/* ====== 2. VERIFY OTP ====== */
router.post("/verify-otp", async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.resetOtp != otp || user.otpExpiry < Date.now()) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  res.json({ message: "OTP verified" });
});

/* ====== 3. RESET PASSWORD ====== */
router.post("/reset-password", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const hashed = await bcrypt.hash(password, 10);
  user.password = hashed;
  user.resetOtp = null;
  user.otpExpiry = null;

  await user.save();

  res.json({ message: "Password reset successful" });
});

export default router;
