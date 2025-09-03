
import { User,BlackListedTokens } from "../DB/Models/index.js";
import { verifyAccessToken } from "../Utils/index.js";
export const authenticationMiddleware=async(req,res,next)=>{
    const {accesstoken}=req.headers;
    if(!accesstoken){
        return res.status(401).json({
            message:"Unauthorized"
        });
    }
    try {
        const decodedData=verifyAccessToken(accesstoken,process.env.JWT_ACCESS_TOKEN_SECRET);
       if(!decodedData.jti){
           return res.status(401).json({
               message:"Unauthorized"
           });
       }
       const blackListedToken=await BlackListedTokens.findOne({tokenId:decodedData.jti});
       if(blackListedToken){
           return res.status(401).json({
               message:"Unauthorized"
           });
       }
       const user =await User.findById(decodedData?.userId,'-password -opts').lean();
       if(!user){
           return res.status(401).json({
               message:"Unauthorized4"
           });
       }
       req.logedInUser={user,accessToken:{tokenId:decodedData.jti,expirationTime:parseInt(decodedData.exp)}};
       next();
    } catch (error) {
        return res.status(401).json({
            message:"Unauthorized5",
            error:error
        });
    }
}
