"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const transaction_controller_1 = require("./transaction.controller");
exports.TransactionRoutes = express_1.default.Router();
exports.TransactionRoutes.post("/updateTransactionStatus", transaction_controller_1.updateTransactionStatus);
exports.TransactionRoutes.post("/fetchTransactionsByUserId", verify_jwt_token_1.verifyJwtToken, transaction_controller_1.fetchTransactionsByUserId);
exports.TransactionRoutes.post("/createWithdrawRequest", verify_jwt_token_1.verifyJwtToken, transaction_controller_1.createWithdrawRequest);
