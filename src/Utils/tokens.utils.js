import jwt from "jsonwebtoken";


export const generateAccessToken=(payload,secretKey,options)=>{
    return jwt.sign(payload,secretKey,options);
}
export const verifyAccessToken=(token,secretKey)=>{
    return jwt.verify(token,secretKey);
}