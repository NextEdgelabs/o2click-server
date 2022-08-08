import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    fetchNewRequest,
    fetchAssignedRequest,
    fetchCompletedRequest,
    fetchInprogressRequest,
    fetchOverdueRequest,
    setFinalServiceStatus,
    fetchworkOrderWithId
}
    from "./serviceRequest.controller"
export const AdminServiceRoutes: Router = express.Router();

// /api/adminService/fetchworkOrderWithId
AdminServiceRoutes.get("/fetchworkOrderWithId/:workOrderId", fetchworkOrderWithId);

// /api/adminService/fetchNewRequest
AdminServiceRoutes.post("/fetchNewRequest", fetchNewRequest);

// /api/adminService/fetchAssignedRequest
AdminServiceRoutes.post("/fetchAssignedRequest", fetchAssignedRequest);

// /api/adminService/fetchInprogressRequest
AdminServiceRoutes.post("/fetchInprogressRequest", fetchInprogressRequest);

// /api/adminService/fetchOverdueRequest
AdminServiceRoutes.get("/fetchOverdueRequest", fetchOverdueRequest);

// /api/adminService/fetchCompletedRequest
AdminServiceRoutes.post("/fetchCompletedRequest", fetchCompletedRequest);

// /api/adminService/setFinalServiceStatus
AdminServiceRoutes.post("/setFinalServiceStatus", setFinalServiceStatus);

