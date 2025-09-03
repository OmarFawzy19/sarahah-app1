import mongoose from "mongoose"; 
import { GENDERENUM,ROLEENUM ,PROVIDERS_ENUM} from "../../Common/enums/user.enum.js";

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        // required: true,
        lowercase: true,
       
    },
    lastName: {
        type: String,
        // required: true,
        lowercase: true,
       
    },
    age: {
        type: Number,
        
        min: [18, "Age must be at least 18"],
        max: [120, "Age must be at most 120"],
        index: {
            name: "idx_age"
        }
    },
    gender: {
        type: String,
        // required: true,
        enum: Object.values(GENDERENUM),
        default: "male",
        lowercase: true,
       
    },
    email: {
        type: String,
        // required: true,
        index: {
            name: "idx_email",
            unique: true
        }
    },
    password: {
        type: String,
        // required: true,
        
    },
    phoneNumber: {
        type: String
    },
    role:{
        type:String,
        enum:Object.values(ROLEENUM),
        default:"user"
    },
    opts: {
        confirmation: String,
        resetPasswordOtp: String,
        resetPasswordExpiry: Date
    },
    isConfirmed: {
        type: Boolean,
        default: false
    },
    provider:{
        type:String,
        enum:Object.values(PROVIDERS_ENUM),
        default:PROVIDERS_ENUM.LOCAL
    },
    sub:{
        type:String,
        unique:true
    },
    profilePicture:{
        secure_url:String,
        public_id:String
    }

}, {
    timestamps: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    }
});

userSchema.virtual("fullName").get(function () {
    return `${this.firstName} ${this.lastName}`;
});
userSchema.methods = {
    getFullName() {
        return `${this.firstName} ${this.lastName}`;
    },
    getDoubleAge() {
        return this.age * 2;
    }
};


userSchema.index({ firstName: 1, lastName: 1 }, { name: "idx_fullName", unique: true });
userSchema.virtual("messages",{
    ref:"Message",
    localField:"_id",
    foreignField:"receiverId"
})

export const User = mongoose.model("user", userSchema); 

