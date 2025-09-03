import { Router } from "express";
import* as userServices from "../Services/user.service.js";
import { authenticationMiddleware,authorizationMiddleware,localapproach,hostapproach } from "../../../middlewares/index.js";
import { ROLEENUM } from "../../../Common/enums/user.enum.js";

const userController = Router();

userController.get("/list",authenticationMiddleware,authorizationMiddleware([ROLEENUM.SUPER_ADMIN,ROLEENUM.ADMIN]),userServices.listUsersService);
userController.put("/update",authenticationMiddleware,userServices.updateUserService);
userController.delete("/delete",authenticationMiddleware,userServices.deleteUserService);
// userController.post("/uploadProfilePicture",authenticationMiddleware,localapproach({folderPath:"profilePictures",limits:{files:1}}).single("profilePicture"),userServices.uploadProfilePictureService);
userController.post("/uploadProfilePicture",authenticationMiddleware,hostapproach({}).single("profilePicture"),userServices.uploadProfilePictureService);








export  {userController};