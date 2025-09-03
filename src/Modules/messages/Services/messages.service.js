import { Message,User } from "../../../DB/Models/index.js";


export const sendMessageService=async(req,res)=>{
    try {
        const {content}=req.body;
        const {receiverId}=req.params;
        const user=await User.findById(receiverId);
        if(!user){
            return res.status(404).json({
                message:"User not found"
            });
        }
        const message=await Message.create({content,receiverId});
        return res.status(200).json({
            message
        });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            error:error.message
        }); 
    }
}


export const makeMessagePublicService = async (req, res) => {
    try {
        const { messageId } = req.params;
        const {userId}=req.logedInUser.user; 

        const message = await Message.findById(messageId);
        if (!message) {
            return res.status(404).json({ message: "Message not found" });
        }

        if (message.receiverId.toString() !== userId) {
            return res.status(403).json({ message: "Unauthorized" });
        }

        message.isPublic = true;
        await message.save();

        return res.status(200).json({
            message: "Message is now public",
            data: message
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export const listPublicMessagesService = async (req, res) => {
    try {
        const publicMessages = await Message.find({ isPublic: true }).populate([
            { path: "receiverId", select: "firstName lastName" }
        ]);

        return res.status(200).json({
            messages: publicMessages
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

export const listUserMessagesService = async (req, res) => {
    try {
        const { userId } = req.logedInUser.user;

        const messages = await Message.find({ receiverId: userId }).populate([
            { path: "receiverId", select: "firstName lastName" }
        ]);

        return res.status(200).json({
            messages
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error", error: error.message });
    }
};
