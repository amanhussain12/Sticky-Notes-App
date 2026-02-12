import mongoose from "mongoose";

export const dbConnect = ()=>{
    console.log("process.env.MONGODB_URI", process.env.MONGODB_URI)
    const URI = process.env.MONGODB_URI
    mongoose.connect(URI)
    .then(res =>console.log("mongodb connected"))
    .catch(err =>console.log("mongodb error", err))
}