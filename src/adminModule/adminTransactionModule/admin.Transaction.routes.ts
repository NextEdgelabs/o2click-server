import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllTransaction, fetchTransactionDetailsWithId } from "./admin.Transaction.controller";
import { createEmployeePayout, fetchPayoutById } from "./razorpayx.controller";

export const AdminTransactionRoutes: Router = express.Router();

//  /api/adminTransaction/fetchAllTransaction
AdminTransactionRoutes.post("/fetchAllTransaction", verifyJwtToken, fetchAllTransaction);

// /api/adminTransaction/fetchTransactionDetailsWithId
AdminTransactionRoutes.get("/fetchTransactionDetailsWithId/:transactionID", verifyJwtToken, fetchTransactionDetailsWithId);

// /api/adminTransaction/createEmployeePayout
AdminTransactionRoutes.post("/createEmployeePayout", createEmployeePayout);

// /api/adminTransaction/fetchPayoutById
AdminTransactionRoutes.get("/fetchPayoutById", fetchPayoutById);