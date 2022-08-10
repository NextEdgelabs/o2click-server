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
export const WorkOrderRoutes: Router = express.Router();

// /api/adminService/fetchworkOrderWithId
WorkOrderRoutes.get("/fetchworkOrderWithId/:workOrderId", fetchworkOrderWithId);

// /api/adminService/fetchNewRequest
WorkOrderRoutes.post("/fetchNewRequest", fetchNewRequest);

// /api/adminService/fetchAssignedRequest
WorkOrderRoutes.post("/fetchAssignedRequest", fetchAssignedRequest);

// /api/adminService/fetchInprogressRequest
WorkOrderRoutes.post("/fetchInprogressRequest", fetchInprogressRequest);

// /api/adminService/fetchOverdueRequest
WorkOrderRoutes.get("/fetchOverdueRequest", fetchOverdueRequest);

// /api/adminService/fetchCompletedRequest
WorkOrderRoutes.post("/fetchCompletedRequest", fetchCompletedRequest);

// /api/adminService/setFinalServiceStatus
WorkOrderRoutes.post("/setFinalServiceStatus", setFinalServiceStatus);

// /api/adminService/setCompletedResponse
WorkOrderRoutes.post("/setCompletedResponse", setCompletedResponse);



