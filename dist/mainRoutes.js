"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
const user_routes_1 = require("./appModule/user/user.routes");
const adminAuth_route_1 = require("./adminModule/adminAuth/adminAuth.route");
const auth_routes_1 = require("./utils/generic/auth/auth.routes");
app.use("/adminAuth", adminAuth_route_1.AdminAuthRoutes);
app.use("/auth", auth_routes_1.AuthRoutes);
app.use("/user", user_routes_1.UserRoutes);
module.exports = app;
