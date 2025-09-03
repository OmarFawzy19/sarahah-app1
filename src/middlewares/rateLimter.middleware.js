import MongoStore from "rate-limit-mongo";
import mongoose from "mongoose";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { getCountryCode } from "../Utils/index.js";
export const limiter=rateLimit({
    windowMs:15*60*1000,
    max:async function(req){
       const country_code=await getCountryCode(req.headers["x-forwarded-for"]||req.ip);
       if(country_code==="EG") return 100;
       return 50;
    },
    message:"Too many requests from this IP, please try again after 15 minutes",
    handler:async(req,res)=>{
        res.status(429).json({message:"Too many requests from this IP, please try again after 15 minutes"});
    },
    keyGenerator:(req)=>{
      const ipkey= ipKeyGenerator(req.headers["x-forwarded-for"]||req.ip);
      return `${ipkey}-${req.path}`;
    },
    // store:new MongoStore({
    //     connection: mongoose.connection.getClient(),
    //     collection:"rateLimitt",
    //     expireTimeMs:15*60*1000
    // })
});

