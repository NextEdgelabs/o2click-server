"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const notification_controller_1 = require("./notification.controller");
exports.NotificationRoutes = express_1.default.Router();
exports.NotificationRoutes.post("/updateViewState", verify_jwt_token_1.verifyJwtToken, notification_controller_1.updateViewState);
exports.NotificationRoutes.post("/fetchUserNotifcation", verify_jwt_token_1.verifyJwtToken, notification_controller_1.fetchUserNotifcation);
exports.NotificationRoutes.post("/fetchUserNewNotifcation", verify_jwt_token_1.verifyJwtToken, notification_controller_1.fetchUserNewNotifcation);
exports.NotificationRoutes.post("/fetchNewNotifcationCount", verify_jwt_token_1.verifyJwtToken, notification_controller_1.fetchNewNotifcationCount);
