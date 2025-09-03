import mongoose from "mongoose";


const messagesSchema = new mongoose.Schema(
    {
        content: {
            type: String,
            required: true
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        isPublic: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);


export const Message=mongoose.model("Message",messagesSchema);


