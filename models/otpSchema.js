import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
    otp :{
        type : String,
        required : true,
    },
    email :{
        type : String,
        required : true,
    },
    isUsed : {
        type : Boolean,
        default : false,
    },
    expiresAt: {
    type: Date,
    default: () => Date.now() + 10 * 60 * 1000,
  }
},
    { timestamps: true }
);

const otpModel = mongoose.model("otp", otpSchema);
export default otpModel;