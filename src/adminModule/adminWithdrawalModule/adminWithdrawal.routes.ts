
import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchWithdrawalRequest } from "./adminWithdrawal.controller";

export const AdminWithdrawalRoutes: Router = express.Router();

// api/adminWithdrawal/fetchWithdrawalRequest
AdminWithdrawalRoutes.post("/fetchWithdrawalRequest", fetchWithdrawalRequest);



