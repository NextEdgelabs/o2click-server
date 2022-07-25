"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
exports.UserRoutes = express_1.default.Router();
const User_controllers_1 = require("./User.controllers");
exports.UserRoutes.post("/register", User_controllers_1.register);
exports.UserRoutes.post("/editUser", User_controllers_1.editUser);
exports.UserRoutes.post("/isUserExists", User_controllers_1.isUserExists);
exports.UserRoutes.put("/updateProfile", verify_jwt_token_1.verifyJwtToken, User_controllers_1.updateProfile);
exports.UserRoutes.put("/deleteFCMToken", verify_jwt_token_1.verifyJwtToken, User_controllers_1.deleteFCMToken);
exports.UserRoutes.post("/fetchAllUser", verify_jwt_token_1.verifyJwtToken, User_controllers_1.fetchAllUser);
exports.UserRoutes.post("/suspendUser", verify_jwt_token_1.verifyJwtToken, User_controllers_1.suspendUser);
exports.UserRoutes.post("/deleteUser", verify_jwt_token_1.verifyJwtToken, User_controllers_1.deleteUser);
exports.UserRoutes.put("/addNewAddress", verify_jwt_token_1.verifyJwtToken, User_controllers_1.addNewAddress);
