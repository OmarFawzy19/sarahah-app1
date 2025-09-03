export const fileTypes={
    IMAGE:"image",
    VIDEO:"video",
    AUDIO:"audio",
    APPLICATION:"application",
    TEXT:"text",
    

}
export const allowedFileExtensions={
    [fileTypes.IMAGE]:["jpg","jpeg","png","gif","webp"],
    [fileTypes.VIDEO]:["mp4","avi","mkv","mov","wmv"],
    [fileTypes.AUDIO]:["mp3","wav","aac","flac","ogg"],
    [fileTypes.APPLICATION]:["pdf","doc","docx","xls","xlsx"],
    [fileTypes.TEXT]:["txt","csv","json","xml","html"],
}
