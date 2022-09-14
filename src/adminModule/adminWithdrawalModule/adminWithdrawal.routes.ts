
import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchWithdrawalRequest, fetchWithdrawalWithId } from "./adminWithdrawal.controller";

export const AdminWithdrawalRoutes: Router = express.Router();

// api/adminWithdrawal/fetchWithdrawalRequest
AdminWithdrawalRoutes.get("/fetchWithdrawalRequest",verifyJwtToken, fetchWithdrawalRequest);

// /api/adminWithdrawal/fetchWithdrawalWithId
AdminWithdrawalRoutes.post("/fetchWithdrawalWithId",verifyJwtToken, fetchWithdrawalWithId);

