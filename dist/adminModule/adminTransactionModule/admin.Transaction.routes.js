"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminTransactionRoutes = void 0;
const express_1 = __importDefault(require("express"));
const admin_Transaction_controller_1 = require("./admin.Transaction.controller");
exports.AdminTransactionRoutes = express_1.default.Router();
exports.AdminTransactionRoutes.get("/fetchAllTransaction", admin_Transaction_controller_1.fetchAllTransaction);
exports.AdminTransactionRoutes.get("/fetchTransactionDetailsWithId/:transactionID", admin_Transaction_controller_1.fetchTransactionDetailsWithId);
