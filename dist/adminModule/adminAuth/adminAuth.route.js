"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminAuthRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const adminAuth_controller_1 = require("./adminAuth.controller");
exports.AdminAuthRoutes = express_1.default.Router();
exports.AdminAuthRoutes.post("/registerAdmin", adminAuth_controller_1.registerAdmin);
exports.AdminAuthRoutes.post("/verifyAdminUser", adminAuth_controller_1.verifyAdminUser);
exports.AdminAuthRoutes.post("/getAdminDetails", verify_jwt_token_1.verifyJwtToken, adminAuth_controller_1.getAdminDetails);
