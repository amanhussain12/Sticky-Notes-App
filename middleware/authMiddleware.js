import jwt from "jsonwebtoken";
import userModel from "../models/UserSchema.js";

const authMiddleware = async (req, res, next) => {
  try {
    // 🔹 Header se token uthao
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token missing",
        status: false,
      });
    }

    // 🔹 "Bearer token_here"
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        message: "Invalid token format",
        status: false,
      });
    }

    // 🔹 Verify token
    const decoded = jwt.verify(token, process.env.PRIVATE_KEY);

    // 🔹 User DB se lao
    const user = await userModel.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        message: "User not found",
        status: false,
      });
    }

    req.user = user;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
      status: false,
    });
  }
};

export default authMiddleware;
