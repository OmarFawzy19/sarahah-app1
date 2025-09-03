import { deleteFileFromCloudinary, uploadFileToCloudinary } from "../../../Common/Services/cloudinary.service.js";
import { User } from "../../../DB/Models/index.js";
import { asymmetricDecrypt } from "../../../Utils/encryption.utils.js";
import { customAlphabet } from "nanoid";
import fs from "node:fs";
const uniqueOtp=customAlphabet("1234567890",6);

export const listUsersService=async(req,res)=>{
    try {
        let users=await User.find().populate("messages");
        users=users.map(user=>{
            return{
                ...user._doc,//to get the document اكني بحولها ل object
                phoneNumber:asymmetricDecrypt(user.phoneNumber),
                messages: user.messages
            
            }
        })
        return res.status(200).json({
            message:"Users listed successfully",
            users
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
}


export const updateUserService=async(req,res)=>{
    try {
        const {userId}=req.logedInUser;
        const {firstName,lastName,email,age,gender}=req.body;
        const user = await User.findByIdAndUpdate(userId,{
            firstName,
            lastName,
            email,
            age,
            gender
        },{
            new:true
        });
        return res.status(200).json({
            message:"User updated successfully",
            user
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
};

export const deleteUserService=async(req,res)=>{
    try {
        const {userId}=req.logedInUser;
        const user = await User.findByIdAndDelete(userId);
        fs.unlinkSync(user.profilePicture);
        await deleteFileFromCloudinary(user.profilePicture.public_id);
        return res.status(200).json({
            message:"User deleted successfully",
            user
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error
        }); 
    }
};

export const uploadProfilePictureService=async(req,res)=>{
    try {
        const { _id: userId } = req.logedInUser.user;
        const {path}=req.file;
        const {secure_url,public_id}=await uploadFileToCloudinary(path,{
            folder:"sarahah-app/users/profile-pictures",
            use_filename:true
        });

        const user = await User.findByIdAndUpdate(userId,{
            profilePicture:{
                secure_url,
                public_id
            }
        },{
            new:true
        })
        return res.status(200).json({
            message:"Profile picture uploaded successfully",
            user
        })
    }
    catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error:error.message
        }); 
    }
}

