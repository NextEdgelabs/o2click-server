"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminNotificationRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Notification_controller_1 = require("./admin.Notification.controller");
exports.AdminNotificationRoutes = express_1.default.Router();
exports.AdminNotificationRoutes.post("/fetchNotification", verify_jwt_token_1.verifyJwtToken, admin_Notification_controller_1.fetchNotification);
exports.AdminNotificationRoutes.post("/fetchNewNotification", verify_jwt_token_1.verifyJwtToken, admin_Notification_controller_1.fetchNewNotification);
exports.AdminNotificationRoutes.post("/redirectToNotification", verify_jwt_token_1.verifyJwtToken, admin_Notification_controller_1.redirectToNotification);
