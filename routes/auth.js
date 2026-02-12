import express from "express"
import { verifyOTPController , loginController, signupController, restOTPController, forgotPasswordController, resetPasswordController  } from "../controllers/auth.js";

const authRoute = express.Router()

authRoute.post("/signup",signupController);

authRoute.post("/login", loginController);

authRoute.post("/verify-otp" , verifyOTPController)

authRoute.post("/rest-otp" , restOTPController)

authRoute.post("/forgot-password", forgotPasswordController);

authRoute.post("/reset-password", resetPasswordController);

export default authRoute;