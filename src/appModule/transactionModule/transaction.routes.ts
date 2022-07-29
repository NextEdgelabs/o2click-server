import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { updateTransactionStatus, fetchTransactionsByUserId, createWithdrawRequest } from "./transaction.controller";
export const TransactionRoutes: Router = express.Router();

// api/transaction/updateTransactionStatus
TransactionRoutes.post("/updateTransactionStatus", updateTransactionStatus);

// api/transaction/fetchTransactionsByUserId
TransactionRoutes.post("/fetchTransactionsByUserId", verifyJwtToken, fetchTransactionsByUserId);

// api/transaction/createWithdrawRequest
TransactionRoutes.post("/createWithdrawRequest", verifyJwtToken, createWithdrawRequest);

