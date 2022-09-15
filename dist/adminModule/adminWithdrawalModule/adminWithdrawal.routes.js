"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminWithdrawalRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const adminWithdrawal_controller_1 = require("./adminWithdrawal.controller");
exports.AdminWithdrawalRoutes = express_1.default.Router();
exports.AdminWithdrawalRoutes.get("/fetchWithdrawalRequest", verify_jwt_token_1.verifyJwtToken, adminWithdrawal_controller_1.fetchWithdrawalRequest);
exports.AdminWithdrawalRoutes.post("/fetchWithdrawalWithId", verify_jwt_token_1.verifyJwtToken, adminWithdrawal_controller_1.fetchWithdrawalWithId);
