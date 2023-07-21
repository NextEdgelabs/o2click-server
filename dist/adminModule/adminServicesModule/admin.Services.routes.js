"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminOurServiceRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Services_controller_1 = require("./admin.Services.controller");
exports.AdminOurServiceRoutes = express_1.default.Router();
exports.AdminOurServiceRoutes.post("/fetchAllServices", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.fetchAllServices);
exports.AdminOurServiceRoutes.get("/fetchServiceWithId/:id", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.fetchServiceWithId);
exports.AdminOurServiceRoutes.post("/AddServices", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.AddServices);
exports.AdminOurServiceRoutes.post("/updateServices", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.updateServices);
exports.AdminOurServiceRoutes.post("/setServiceStatus", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.setServiceStatus);
exports.AdminOurServiceRoutes.post("/rejectWorkOrder", verify_jwt_token_1.verifyJwtToken, admin_Services_controller_1.rejectWorkOrder);
