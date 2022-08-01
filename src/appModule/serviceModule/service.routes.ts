import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    createService,
    fetchAllServices
} from "./service.controller";
export const ServiceRoutes: Router = express.Router();

// api/service/createService
ServiceRoutes.post("/createService", verifyJwtToken, createService);

// api/service/fetchAllServices
ServiceRoutes.post("/fetchAllServices", verifyJwtToken, fetchAllServices);

