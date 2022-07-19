"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppGeneralInfoRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../../utils/middleware/verify-jwt-token");
const appGeneralInfo_controller_1 = require("../controller/appGeneralInfo.controller");
exports.AppGeneralInfoRoutes = express_1.default.Router();
exports.AppGeneralInfoRoutes.post("/createInfo", verify_jwt_token_1.verifyJwtToken, appGeneralInfo_controller_1.createInfo);
exports.AppGeneralInfoRoutes.post("/fetchInfo", verify_jwt_token_1.verifyJwtToken, appGeneralInfo_controller_1.fetchInfo);
exports.AppGeneralInfoRoutes.post("/fetchPolicy", appGeneralInfo_controller_1.fetchPolicy);
exports.AppGeneralInfoRoutes.post("/updateInfo", verify_jwt_token_1.verifyJwtToken, appGeneralInfo_controller_1.updateInfo);
