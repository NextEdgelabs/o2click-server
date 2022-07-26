import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {fetchAllRequest} from "./serviceRequest.controller"
export const AdminServiceRoutes: Router = express.Router();

// api/adminService/fetchAllRequest
AdminServiceRoutes.get("/fetchAllRequest",fetchAllRequest)

