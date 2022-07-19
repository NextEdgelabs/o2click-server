
import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { getAdminDetails, registerAdmin, verifyAdminUser } from "./adminAuth.controller";

export const AdminAuthRoutes: Router = express.Router();

// api/adminAuth/registerAdmin
AdminAuthRoutes.post("/registerAdmin", registerAdmin);

// api/adminAuth/verifyAdminUser
AdminAuthRoutes.post("/verifyAdminUser", verifyAdminUser);

// api/adminAuth/getAdminDetails
AdminAuthRoutes.post("/getAdminDetails",verifyJwtToken, getAdminDetails);


