import {v2 as cloudinaryV2} from "cloudinary";
cloudinaryV2.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
});

export const uploadFileToCloudinary=async(filePath,options)=>{
    const result=await cloudinaryV2.uploader.upload(filePath,options);
    return result;
}

export const uploadmanyToCloudinary=async(files,options)=>{
  const result=[];
  for(const filePath of files){
    const {secure_url,public_id}=await uploadFileToCloudinary(filePath,options);
    result.push({secure_url,public_id});
  }
  return result;
}
export const deleteFileFromCloudinary=async(public_id)=>{
    const result=await cloudinaryV2.uploader.destroy(public_id);
    return result;
}
export const deleteCloudinaryFilesUsingPublicIds=async(public_ids)=>{
    const result=await cloudinaryV2.api.delete_resources(public_ids);
    return result;
}
export const cleanUpFolderInCloudinary=async(folderName)=>{
    const result=await cloudinaryV2.api.delete_resources_by_prefix(folderName);
    return result;
}
export const deleteFolderInCloudinary=async(folderName)=>{
    await cloudinaryV2.api.delete_resources_by_prefix(folderName);
    const result=await cloudinaryV2.api.delete_folder(folderName);
    return result;
}

