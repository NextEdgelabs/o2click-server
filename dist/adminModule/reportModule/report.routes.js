"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const report_controller_1 = require("./report.controller");
exports.ReportRoutes = express_1.default.Router();
exports.ReportRoutes.post("/generateIndividualSectionReport", verify_jwt_token_1.verifyJwtToken, report_controller_1.generateIndividualSectionReport);
exports.ReportRoutes.post("/fetchAllReport", report_controller_1.fetchAllReport);
