import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { createNewMessage, fetchMessageOfOrderChat, fetchMessages } from "./chat.controller";
export const ChatRoutes: Router = express.Router();

// api/chat/createNewMessage
ChatRoutes.post("/createNewMessage", verifyJwtToken, createNewMessage);

// api/chat/fetchMessages
ChatRoutes.post("/fetchMessages", verifyJwtToken, fetchMessages);

// api/chat/fetchMessageOfOrderChat
ChatRoutes.post("/fetchMessageOfOrderChat", verifyJwtToken, fetchMessageOfOrderChat);

