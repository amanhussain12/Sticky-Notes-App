import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name :{
        type : String,
        required : true,
        trim: true,
    },
    age :{
        type : Number,
        required : true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    password :{
        type : String,
        required : true
    },
    isVerified : {
        type : Boolean,
        default : false,
    }
},
{
     timestamps: true 
});

const userModel = mongoose.model("user", userSchema);
export default userModel;