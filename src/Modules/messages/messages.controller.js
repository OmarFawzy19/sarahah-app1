import { Router } from "express";
import * as messagesService from "./Services/messages.service.js";

const messagesController = Router();

messagesController.post("/send/:receiverId", messagesService.sendMessageService);

messagesController.patch("/:messageId/make-public", messagesService.makeMessagePublicService);

messagesController.get("/public", messagesService.listPublicMessagesService);

messagesController.get("/my", messagesService.listUserMessagesService);

export { messagesController };
