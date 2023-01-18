import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    fetchWorkOrders,
    setFinalServiceStatus,
    fetchworkOrderWithId,
    setCompletedResponse,
    updateEmployeeDueDate,
    fetchSiteStats,
    fetchExpressServiceCount,
    fetchPastServices
}
    from "./workOrder.controller"
export const AdminWorkOrderRoutes: Router = express.Router();

// /api/adminService/fetchworkOrderWithId
AdminWorkOrderRoutes.get("/fetchworkOrderWithId/:workOrderId",verifyJwtToken, fetchworkOrderWithId);

// /api/adminService/fetchExpressServiceCount
AdminWorkOrderRoutes.get("/fetchExpressServiceCount",verifyJwtToken, fetchExpressServiceCount);

// // /api/adminService/fetchNewRequest
// AdminWorkOrderRoutes.post("/fetchNewRequest",verifyJwtToken, fetchNewRequest);

// // /api/adminService/fetchAssignedRequest
// AdminWorkOrderRoutes.post("/fetchAssignedRequest",verifyJwtToken, fetchAssignedRequest);

// // /api/adminService/fetchInprogressRequest
// AdminWorkOrderRoutes.post("/fetchInprogressRequest",verifyJwtToken, fetchInprogressRequest);

// // /api/adminService/fetchOverdueRequest
// AdminWorkOrderRoutes.get("/fetchOverdueRequest",verifyJwtToken, fetchOverdueRequest);

// // /api/adminService/fetchCompletedRequest
// AdminWorkOrderRoutes.post("/fetchCompletedRequest",verifyJwtToken, fetchCompletedRequest);

// /api/adminService/fetchWorkOrders
AdminWorkOrderRoutes.post("/fetchWorkOrders",verifyJwtToken, fetchWorkOrders);

// /api/adminService/fetchSiteStats
AdminWorkOrderRoutes.get("/fetchSiteStats",verifyJwtToken, fetchSiteStats);

// /api/adminService/updateEmployeeDueDate
AdminWorkOrderRoutes.post("/updateEmployeeDueDate",verifyJwtToken, updateEmployeeDueDate);

// /api/adminService/setFinalServiceStatus
AdminWorkOrderRoutes.post("/setFinalServiceStatus",verifyJwtToken, setFinalServiceStatus);

// /api/adminService/setCompletedResponse
AdminWorkOrderRoutes.post("/setCompletedResponse",verifyJwtToken, setCompletedResponse);

// /api/adminService/fetchPastServices
AdminWorkOrderRoutes.post("/fetchPastServices",verifyJwtToken, fetchPastServices);

