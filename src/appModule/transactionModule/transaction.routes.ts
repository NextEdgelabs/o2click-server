import express, { Router } from "express";
import { updateTransactionStatus, fetchTransactionsByUserId } from "./transaction.controller";
export const TransactionRoutes: Router = express.Router();

// api/transaction/updateTransactionStatus
TransactionRoutes.post("/updateTransactionStatus", updateTransactionStatus);

// api/transaction/fetchTransactionsByUserId
TransactionRoutes.post("/fetchTransactionsByUserId", fetchTransactionsByUserId);

