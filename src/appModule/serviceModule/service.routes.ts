import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    createService,
    fetchAllServices,
    createServiceRequest,
    fetchServiceRequestsByUserId,
    updateServiceRequestTransactionStatus,
    fetchServiceRequestsForEmployee,
    updateServiceRequestStatus
} from "./service.controller";
export const ServiceRoutes: Router = express.Router();

// api/service/createService
ServiceRoutes.post("/createService", verifyJwtToken, createService);

// api/service/fetchAllServices
ServiceRoutes.post("/fetchAllServices", verifyJwtToken, fetchAllServices);

// api/service/createServiceRequest
ServiceRoutes.post("/createServiceRequest", verifyJwtToken, createServiceRequest);

// api/service/fetchServiceRequestsByUserId
ServiceRoutes.post("/fetchServiceRequestsByUserId", verifyJwtToken, fetchServiceRequestsByUserId);

// api/service/updateServiceRequestTransactionStatus
ServiceRoutes.post("/updateServiceRequestTransactionStatus", verifyJwtToken, updateServiceRequestTransactionStatus);

// api/service/updateServiceRequestStatus
ServiceRoutes.post("/updateServiceRequestStatus", verifyJwtToken, updateServiceRequestStatus);

// api/service/fetchServiceRequestsForEmployee
ServiceRoutes.post("/fetchServiceRequestsForEmployee", verifyJwtToken, fetchServiceRequestsForEmployee);
