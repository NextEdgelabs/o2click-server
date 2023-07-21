"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminConfigRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Config_controller_1 = require("./admin.Config.controller");
exports.AdminConfigRoutes = express_1.default.Router();
exports.AdminConfigRoutes.get("/fetchConfigInfo", verify_jwt_token_1.verifyJwtToken, admin_Config_controller_1.fetchConfigInfo);
exports.AdminConfigRoutes.post("/updateConfigInfo", verify_jwt_token_1.verifyJwtToken, admin_Config_controller_1.updateConfigInfo);
exports.AdminConfigRoutes.get("/fetchCashbackInfo", verify_jwt_token_1.verifyJwtToken, admin_Config_controller_1.fetchCashbackInfo);
exports.AdminConfigRoutes.get("/fetchEmployeeCutInfo", verify_jwt_token_1.verifyJwtToken, admin_Config_controller_1.fetchEmployeeCutInfo);
exports.AdminConfigRoutes.post("/updateCashbackInfo", verify_jwt_token_1.verifyJwtToken, admin_Config_controller_1.updateCashbackInfo);
exports.AdminConfigRoutes.get("/fetchPrivacyPolicy", admin_Config_controller_1.fetchPrivacyPolicy);
exports.AdminConfigRoutes.post("/createInfo", admin_Config_controller_1.createInfo);
exports.AdminConfigRoutes.post("/updateInfo", admin_Config_controller_1.updateInfo);
