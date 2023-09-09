import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { approveMessageStatus, createNewMessage,fetchNewMessageCount, deleteMessage, fetchMessageOfOrderChat, fetchMessages ,editMessage} from "./chat.controller";
export const ChatRoutes: Router = express.Router();

// api/chat/createNewMessage
ChatRoutes.post("/createNewMessage", verifyJwtToken, createNewMessage);

// api/chat/fetchMessages
ChatRoutes.post("/fetchMessages", verifyJwtToken, fetchMessages);

// api/chat/approveMessageStatus
ChatRoutes.post("/approveMessageStatus", verifyJwtToken, approveMessageStatus);

// /api/chat/fetchNewMessageCount
ChatRoutes.get("/fetchNewMessageCount/:workOrderId", fetchNewMessageCount);

// api/chat/editMessage
ChatRoutes.post("/editMessage", verifyJwtToken, editMessage);

// api/chat/deleteMessage
ChatRoutes.post("/deleteMessage", verifyJwtToken, deleteMessage);

// api/chat/fetchMessageOfOrderChat
ChatRoutes.get("/fetchMessageOfOrderChat/:workOrderId",verifyJwtToken, fetchMessageOfOrderChat);

