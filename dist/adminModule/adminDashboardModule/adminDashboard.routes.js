"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminDashboardRoutes = void 0;
const express_1 = __importDefault(require("express"));
const adminDashboard_controller_1 = require("./adminDashboard.controller");
exports.AdminDashboardRoutes = express_1.default.Router();
exports.AdminDashboardRoutes.get("/fetchDashboardData", adminDashboard_controller_1.fetchDashboardData);
