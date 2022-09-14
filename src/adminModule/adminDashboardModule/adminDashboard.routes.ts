import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchDashboardData } from "./adminDashboard.controller";
export const AdminDashboardRoutes: Router = express.Router();

// /api/adminDashboard/fetchDashboardData
AdminDashboardRoutes.get("/fetchDashboardData",verifyJwtToken, fetchDashboardData)