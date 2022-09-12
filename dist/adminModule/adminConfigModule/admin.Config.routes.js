"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminConfigRoutes = void 0;
const express_1 = __importDefault(require("express"));
const admin_Config_controller_1 = require("./admin.Config.controller");
exports.AdminConfigRoutes = express_1.default.Router();
exports.AdminConfigRoutes.get("/fetchConfigInfo", admin_Config_controller_1.fetchConfigInfo);
exports.AdminConfigRoutes.post("/updateConfigInfo", admin_Config_controller_1.updateConfigInfo);
exports.AdminConfigRoutes.get("/fetchCashbackInfo", admin_Config_controller_1.fetchCashbackInfo);
exports.AdminConfigRoutes.post("/updateCashbackInfo", admin_Config_controller_1.updateCashbackInfo);
