"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminTransactionRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Transaction_controller_1 = require("./admin.Transaction.controller");
const razorpayx_controller_1 = require("./razorpayx.controller");
exports.AdminTransactionRoutes = express_1.default.Router();
exports.AdminTransactionRoutes.post("/fetchAllTransaction", verify_jwt_token_1.verifyJwtToken, admin_Transaction_controller_1.fetchAllTransaction);
exports.AdminTransactionRoutes.get("/fetchTransactionDetailsWithId/:transactionID", verify_jwt_token_1.verifyJwtToken, admin_Transaction_controller_1.fetchTransactionDetailsWithId);
exports.AdminTransactionRoutes.post("/createEmployeePayout", razorpayx_controller_1.createEmployeePayout);
exports.AdminTransactionRoutes.get("/fetchPayoutById", razorpayx_controller_1.fetchPayoutById);
