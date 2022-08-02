import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    createServiceRequest,
    fetchServiceRequestsByUserId,
    updateServiceRequestTransactionStatus,
    updateServiceRequestStatus,
    fetchServiceRequestsForEmployee,
    submitFeedback
}
    from "./service.request.controller";
export const ServiceRequestRoutes: Router = express.Router();

// api/serviceRequest/createServiceRequest
ServiceRequestRoutes.post("/createServiceRequest", verifyJwtToken, createServiceRequest);

// api/serviceRequest/fetchServiceRequestsByUserId
ServiceRequestRoutes.post("/fetchServiceRequestsByUserId", verifyJwtToken, fetchServiceRequestsByUserId);

// api/serviceRequest/updateServiceRequestTransactionStatus
ServiceRequestRoutes.post("/updateServiceRequestTransactionStatus", verifyJwtToken, updateServiceRequestTransactionStatus);

// api/serviceRequest/updateServiceRequestStatus
ServiceRequestRoutes.post("/updateServiceRequestStatus", verifyJwtToken, updateServiceRequestStatus);

// api/serviceRequest/fetchServiceRequestsForEmployee
ServiceRequestRoutes.post("/fetchServiceRequestsForEmployee", verifyJwtToken, fetchServiceRequestsForEmployee);

// api/serviceRequest/submitFeedback
ServiceRequestRoutes.post("/submitFeedback", verifyJwtToken, submitFeedback);