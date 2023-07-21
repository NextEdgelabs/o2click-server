"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminDashboardRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const adminDashboard_controller_1 = require("./adminDashboard.controller");
exports.AdminDashboardRoutes = express_1.default.Router();
exports.AdminDashboardRoutes.post("/fetchDashboardData", verify_jwt_token_1.verifyJwtToken, adminDashboard_controller_1.fetchDashboardData);
exports.AdminDashboardRoutes.post("/fetchRevenueData", verify_jwt_token_1.verifyJwtToken, adminDashboard_controller_1.fetchRevenueData);
exports.AdminDashboardRoutes.post("/fetchTaskData", verify_jwt_token_1.verifyJwtToken, adminDashboard_controller_1.fetchTaskData);
