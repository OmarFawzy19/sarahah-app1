
import bcrypt, { hashSync } from "bcrypt";
import { customAlphabet } from "nanoid";
import { v4 as uuidv4 } from "uuid";
import { OAuth2Client } from "google-auth-library";
import { generateAccessToken, verifyAccessToken,eventEmitter,asymmetricEncrypt } from "../../../Utils/index.js";
import { User,BlackListedTokens } from "../../../DB/Models/index.js";
import { PROVIDERS_ENUM } from "../../../Common/enums/user.enum.js";
import { log } from "node:console";

const uniqueOtp=customAlphabet("1234567890",6);



export const signUpService=async(req,res)=>{
    try {
        const {firstName,lastName,email,password,age,gender,phoneNumber,role}=req.body;
       
            const userExist=await User.findOne({email,provider:PROVIDERS_ENUM.LOCAL});
            if(userExist){
                return res.status(400).json({
                    message:"User already exists"
                });
            }
            const encryptedPhoneNumber=asymmetricEncrypt(phoneNumber);
            
            const hashedPassword=bcrypt.hashSync(password,+process.env.SALT_ROUNDS);
            const otp=uniqueOtp();
            
            
            // eventEmitter.emit("sendEmail",{
            //     to:email,
            //     subject:"confirmation email",
            //     content: " your otp is " + otp
            // })
            
            const user=await User.create ({
                firstName,
                lastName,
                email,
                password:hashedPassword,
            age,
            gender,
            phoneNumber:encryptedPhoneNumber,
            role,
            opts:{
                confirmation:hashSync(otp,+process.env.SALT_ROUNDS)
            }
        });
        return res.status(201).json({
            message:"User created successfully",
            user
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
};

export const confirmUserService=async(req,res)=>{
    try {
       const {email,otp}=req.body;
       const user=await User.findOne({email,isConfirmed:false});
       if(!user){
           return res.status(400).json({
               message:"User not found"
           });
       }
       const isOtpValid=bcrypt.compareSync(otp,user.opts?.confirmation);
       if(!isOtpValid){
           return res.status(400).json({
               message:"Invalid otp"
           });
       }
       user.isConfirmed=true;
       user.opts.confirmation=undefined;
       await user.save();
       return res.status(200).json({
           message:"User confirmed successfully",
           user
       });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
}

export const signInService=async(req,res)=>{
    try {
        const {email,password}=req.body;
        const user=await User.findOne({email,provider:PROVIDERS_ENUM.LOCAL});
        if(!user){
            return res.status(400).json({
                message:"User not found"
            });
        }
        const isPasswordValid=  bcrypt.compareSync(password,user.password);
        if(!isPasswordValid){
            return res.status(400).json({
                message:"Invalid password"
            });
        }
        const accessToken=generateAccessToken({userId:user._id,email:user.email},process.env.JWT_ACCESS_TOKEN_SECRET,{
            expiresIn:parseInt(process.env.JWT_EXPIRES_IN),
            issuer:"Sarah App",
            audience:"Sarah App",
            jwtid:uuidv4()
        });
        const refreshToken=generateAccessToken({userId:user._id,email:user.email},process.env.JWT_REFRESH_TOKEN_SECRET,{
            expiresIn:parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN),
            issuer:"Sarah App",
            audience:"Sarah App",
            jwtid:uuidv4()
        });
        return res.status(200).json({
            message:"User signed in successfully",
            user,
            accessToken,
            refreshToken
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error:error.message
        }); 
    }
}
export const forgetPasswordService = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email, provider: PROVIDERS_ENUM.LOCAL });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const otp = uniqueOtp();
        user.opts = {
            resetPasswordOtp: hashSync(otp, +process.env.SALT_ROUNDS),
            resetPasswordExpiry: Date.now() + 15 * 60 * 1000 
        };
        await user.save();

        eventEmitter.emit("sendEmail", {
            to: email,
            subject: "Password Reset Request",
            content: "Your password reset OTP is " + otp
        });

        return res.status(200).json({ message: "OTP sent to your email" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error });
    }
};

export const resetPasswordService = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await User.findOne({ email, provider: PROVIDERS_ENUM.LOCAL });
        if (!user || !user.opts?.resetPasswordOtp) {
            return res.status(400).json({ message: "Invalid or expired reset request" });
        }

        const isOtpValid = bcrypt.compareSync(otp, user.opts.resetPasswordOtp);
        const isExpired = user.opts.resetPasswordExpiry < Date.now();

        if (!isOtpValid || isExpired) {
            return res.status(400).json({ message: "Invalid or expired OTP" });
        }

        user.password = bcrypt.hashSync(newPassword, +process.env.SALT_ROUNDS);
        user.opts.resetPasswordOtp = undefined;
        user.opts.resetPasswordExpiry = undefined;
        await user.save();

        return res.status(200).json({ message: "Password reset successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error });
    }
};

export const updatePasswordService = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userId = req.logedInUser.user._id;
        console.log(userId);

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isPasswordValid = bcrypt.compareSync(currentPassword, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Current password is incorrect" });
        }

        user.password = bcrypt.hashSync(newPassword, +process.env.SALT_ROUNDS);
        await user.save();

        return res.status(200).json({ message: "Password updated successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error });
    }
};




export const logoutUserService=async(req,res)=>{
    try {
        const {accessToken:{tokenId,expirationTime},user:{_id}}=req.logedInUser;

        const blackListedToken=await BlackListedTokens.create({
            tokenId,
            expirationTime:new Date(expirationTime*1000),
            userId:_id
        });
        return res.status(200).json({
            message:"User logged out successfully",
            blackListedToken
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
}
export const refreshTokenService=async(req,res)=>{
    try {
        const {refreshtoken}=req.headers;
        const decodedData= verifyAccessToken(refreshtoken,process.env.JWT_REFRESH_TOKEN_SECRET);
        const accessToken=generateAccessToken({userId:decodedData.userId,email:decodedData.email},process.env.JWT_ACCESS_TOKEN_SECRET,{
            expiresIn:parseInt(process.env.JWT_EXPIRES_IN),
            jwtid:uuidv4()
        });
        return res.status(200).json({
            message:"User token refreshed successfully",
            accessToken
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error:error
        }); 
    }
}
export const signupWithGmailService = async (req, res) => {
    try {
        const { idToken } = req.body;
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID,
        });

        const { email, given_name, family_name, email_verified, sub } = ticket.getPayload();

        if (!email_verified) {
            return res.status(400).json({ message: "Invalid email" });
        }

        // check if user exists
        const isUserExist = await User.findOne({ sub, provider: PROVIDERS_ENUM.GOOGLE });
        if (isUserExist) {
            return res.status(400).json({ message: "User already exists, please sign in" });
        }

        // create new user
        const newUser = await User.create({
            firstName: given_name,
            lastName: family_name || "",
            email,
            provider: PROVIDERS_ENUM.GOOGLE,
            isConfirmed: true,
            password: hashSync("", +process.env.SALT_ROUNDS), 
            sub,
        });

        return res.status(201).json({
            message: "User signed up successfully",
            user: newUser,
        });

    } catch (error) {
        console.error("Signup Gmail Error:", error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message || error
        });
    }
};

export const signinWithGmailService = async (req, res) => {
    try {
        const { idToken } = req.body;
        const client = new OAuth2Client();
        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.WEB_CLIENT_ID,
        });

        const { email, given_name, family_name, email_verified, sub } = ticket.getPayload();

        if (!email_verified) {
            return res.status(400).json({ message: "Invalid email" });
        }

        // check if user exists
        const user = await User.findOne({ sub, provider: PROVIDERS_ENUM.GOOGLE });
        if (!user) {
            return res.status(404).json({ message: "User not found, please sign up" });
        }

        // update info (optional)
        user.email = email;
        user.firstName = given_name;
        user.lastName = family_name || "";
        await user.save();

        // generate tokens
        const accessToken = generateAccessToken(
            { userId: user._id, email: user.email },
            process.env.JWT_ACCESS_TOKEN_SECRET,
            { expiresIn: parseInt(process.env.JWT_EXPIRES_IN), jwtid: uuidv4() }
        );

        const refreshToken = generateAccessToken(
            { userId: user._id, email: user.email },
            process.env.JWT_REFRESH_TOKEN_SECRET,
            { expiresIn: parseInt(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN), jwtid: uuidv4() }
        );

        return res.status(200).json({
            message: "User signed in successfully",
            user,
            accessToken,
            refreshToken
        });

    } catch (error) {
        console.error("Signin Gmail Error:", error);
        return res.status(500).json({
            message: "Internal server error",
            error: error.message || error
        });
    }
};

