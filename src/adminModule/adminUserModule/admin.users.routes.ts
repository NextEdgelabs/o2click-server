import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllUsers,fetchUserEnrollService} from "./admin.users.controller";

export const AdminUsersRoutes: Router = express.Router();

// /api/adminUsers/fetchAllUsers
AdminUsersRoutes.post("/fetchAllUsers",verifyJwtToken,fetchAllUsers)

// /api/adminUsers/fetchUserEnrollService
AdminUsersRoutes.post("/fetchUserEnrollService",verifyJwtToken,fetchUserEnrollService);
