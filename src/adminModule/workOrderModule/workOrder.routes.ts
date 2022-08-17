import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    fetchNewRequest,
    fetchAssignedRequest,
    fetchCompletedRequest,
    fetchInprogressRequest,
    fetchOverdueRequest,
    setFinalServiceStatus,
    fetchworkOrderWithId,
    setCompletedResponse
}
    from "./workOrder.controller"
export const AdminWorkOrderRoutes: Router = express.Router();

// /api/adminService/fetchworkOrderWithId
AdminWorkOrderRoutes.get("/fetchworkOrderWithId/:workOrderId", fetchworkOrderWithId);

// /api/adminService/fetchNewRequest
AdminWorkOrderRoutes.post("/fetchNewRequest",verifyJwtToken, fetchNewRequest);

// /api/adminService/fetchAssignedRequest
AdminWorkOrderRoutes.post("/fetchAssignedRequest",verifyJwtToken, fetchAssignedRequest);

// /api/adminService/fetchInprogressRequest
AdminWorkOrderRoutes.post("/fetchInprogressRequest",verifyJwtToken, fetchInprogressRequest);

// /api/adminService/fetchOverdueRequest
AdminWorkOrderRoutes.get("/fetchOverdueRequest",verifyJwtToken, fetchOverdueRequest);

// /api/adminService/fetchCompletedRequest
AdminWorkOrderRoutes.post("/fetchCompletedRequest",verifyJwtToken, fetchCompletedRequest);

// /api/adminService/setFinalServiceStatus
AdminWorkOrderRoutes.post("/setFinalServiceStatus", setFinalServiceStatus);

// /api/adminService/setCompletedResponse
AdminWorkOrderRoutes.post("/setCompletedResponse", setCompletedResponse);



