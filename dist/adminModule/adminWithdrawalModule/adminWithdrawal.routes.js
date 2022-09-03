"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminWithdrawalRoutes = void 0;
const express_1 = __importDefault(require("express"));
const adminWithdrawal_controller_1 = require("./adminWithdrawal.controller");
exports.AdminWithdrawalRoutes = express_1.default.Router();
exports.AdminWithdrawalRoutes.post("/fetchWithdrawalRequest", adminWithdrawal_controller_1.fetchWithdrawalRequest);
