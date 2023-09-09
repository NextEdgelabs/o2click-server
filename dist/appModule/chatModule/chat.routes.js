"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const chat_controller_1 = require("./chat.controller");
exports.ChatRoutes = express_1.default.Router();
exports.ChatRoutes.post("/createNewMessage", verify_jwt_token_1.verifyJwtToken, chat_controller_1.createNewMessage);
exports.ChatRoutes.post("/fetchMessages", verify_jwt_token_1.verifyJwtToken, chat_controller_1.fetchMessages);
exports.ChatRoutes.post("/approveMessageStatus", verify_jwt_token_1.verifyJwtToken, chat_controller_1.approveMessageStatus);
exports.ChatRoutes.get("/fetchNewMessageCount/:workOrderId", chat_controller_1.fetchNewMessageCount);
exports.ChatRoutes.post("/editMessage", verify_jwt_token_1.verifyJwtToken, chat_controller_1.editMessage);
exports.ChatRoutes.post("/deleteMessage", verify_jwt_token_1.verifyJwtToken, chat_controller_1.deleteMessage);
exports.ChatRoutes.get("/fetchMessageOfOrderChat/:workOrderId", verify_jwt_token_1.verifyJwtToken, chat_controller_1.fetchMessageOfOrderChat);
