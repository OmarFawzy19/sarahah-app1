import { Router } from "express";
import* as userServices from "../Services/auth.service.js";
import { validationMiddleware,authenticationMiddleware } from "../../../middlewares/index.js";
import { SignUpSchema } from "../../../Validators/schemas/user.schema.js";
const authController = Router();

authController.post("/signUp",validationMiddleware(SignUpSchema),userServices.signUpService);
authController.post("/signup-gmail",userServices.signupWithGmailService);
authController.post("/signin-gmail",userServices.signinWithGmailService);
authController.post("/logout",authenticationMiddleware,userServices.logoutUserService);
authController.put("/confirm",userServices.confirmUserService);
authController.post("/signIn",userServices.signInService);
authController.post("/refreshToken",userServices.refreshTokenService);
authController.post("/forgetPassword",userServices.forgetPasswordService);
authController.post("/resetPassword",userServices.resetPasswordService);
authController.put("/updatePassword",authenticationMiddleware,userServices.updatePasswordService);





export {authController};