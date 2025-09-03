import express from "express";
import 'dotenv/config';
import DBconnection from "./DB/db.connection.js";
import {userController,authController,messagesController} from "./Modules/controller.index.js";
import cors from "cors";
import helmet from "helmet";
import { cleanExpiredTokens } from "./Utils/cron/deleteExpiredTokens.js";
import { limiter } from "./middlewares/index.js";
const app = express();
app.use(express.json());

app.use("/uploads",express.static("uploads"));

DBconnection();
cleanExpiredTokens();
const whitelist =process.env.WHITE_LISTED_ORIGINS;

// const corsOptions = {
//   origin: function (origin, callback) {
//     if (whitelist.includes(origin)) {
//       callback(null, true)
//     } else {
//       callback(new Error('Not allowed by CORS'))
//     }
//   }
// }
// app.use(cors(corsOptions));

app.use(helmet());

app.use(limiter);
app.get("/test",(req,res)=>res.send("test"));

app.use("/api/users",userController,authController);
app.use("/api/messages",messagesController);



app.use((req,res,next)=>{
    res.status(404).json({message:"Page not found"});
})

app.use((err,req,res,next)=>{
    console.log(err);
    res.status(500).json({message:"Internal Server Error",error:err,stack:err.stack});
})

app.listen(+process.env.PORT,()=>{
    console.log("Server is running on port "+process.env.PORT);
})
