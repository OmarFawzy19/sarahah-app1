import multer from "multer";
import fs from "node:fs";
import { fileTypes,allowedFileExtensions } from "../Common/constants/files.constants.js";

function checkOrCreateFolder(folderPath){
    if (!fs.existsSync(folderPath)){
        fs.mkdirSync(folderPath,{recursive:true});
    }
}

export const localapproach=({
    folderPath="sample",
    limits={}
    
    // filename
})=>{
    const storage =multer.diskStorage({
        destination:(req,file,cb)=>{
            const finalPath=`uploads/${folderPath}`;
            checkOrCreateFolder(finalPath);
            cb(null,finalPath)
        },
        filename:(req,file,cb)=>{
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null,uniqueSuffix+"-"+file.originalname)
        }
    })
    const fileFilter=(req,file,cb)=>{
        const fileKey=file.mimetype.split("/")[0].toUpperCase();
        const fileType=fileTypes[fileKey];
        if(!fileType){
            return cb(new Error("Invalid file type"),false);
        }
        const fileExtension=file.mimetype.split("/")[1];
        if(!allowedFileExtensions[fileType].includes(fileExtension)){
            return cb(new Error("Invalid file extension"),false);
        }
       return cb(null,true);
    }
    return multer({limits,
    fileFilter,
    storage })
}

//HOST APPROACH
export const hostapproach=({
    limits={}
})=>{
    const storage =multer.diskStorage({
        filename:(req,file,cb)=>{
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
            cb(null,uniqueSuffix+"-"+file.originalname)
        }
    });
    const fileFilter=(req,file,cb)=>{
        const fileKey=file.mimetype.split("/")[0].toUpperCase();
        const fileType=fileTypes[fileKey];
        if(!fileType){
            return cb(new Error("Invalid file type"),false);
        }
        const fileExtension=file.mimetype.split("/")[1];
        if(!allowedFileExtensions[fileType].includes(fileExtension)){
            return cb(new Error("Invalid file extension"),false);
        }
       return cb(null,true);
    }
    return multer({limits,
    fileFilter,
    storage })
}

