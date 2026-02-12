import express from "express";
import cors from "cors";
import { dbConnect } from "./config/db.js";
import dotenv from "dotenv";
import authRoute from "./routes/auth.js";
import userRoute from "./routes/user.js";

dotenv.config();
 
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cors());

dbConnect();
app.use("/api" , authRoute);
app.use("/api", userRoute);


    app.get("/" , (req , res)=>{
        res.json({
            message : "Server Running...",
        });
        
    });
app.listen(PORT,()=> console.log(`server running on http://localhost:${PORT}`))