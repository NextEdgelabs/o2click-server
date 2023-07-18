import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchDashboardData, fetchRevenueData, fetchTaskData } from "./adminDashboard.controller";
export const AdminDashboardRoutes: Router = express.Router();

// /api/adminDashboard/fetchDashboardData
AdminDashboardRoutes.post("/fetchDashboardData",verifyJwtToken, fetchDashboardData);

// /api/adminDashboard/fetchRevenueData
AdminDashboardRoutes.post("/fetchRevenueData",verifyJwtToken, fetchRevenueData);

// /api/adminDashboard/fetchTaskData
AdminDashboardRoutes.post("/fetchTaskData",verifyJwtToken, fetchTaskData);