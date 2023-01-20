"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminUsersRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_users_controller_1 = require("./admin.users.controller");
exports.AdminUsersRoutes = express_1.default.Router();
exports.AdminUsersRoutes.post("/fetchAllUsers", verify_jwt_token_1.verifyJwtToken, admin_users_controller_1.fetchAllUsers);
exports.AdminUsersRoutes.get("/fetchUserWithId/:id", verify_jwt_token_1.verifyJwtToken, admin_users_controller_1.fetchUserWithId);
exports.AdminUsersRoutes.post("/fetchUserEnrollService", verify_jwt_token_1.verifyJwtToken, admin_users_controller_1.fetchUserEnrollService);
