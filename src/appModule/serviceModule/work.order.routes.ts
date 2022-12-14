import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
    createWorkOrder,
    fetchWorkOrdersByUserId,
    updateWorkOrderTransactionStatus,
    updateWorkOrderStatus,
    fetchWorkOrdersForEmployee,
    submitFeedback,
    fetchChatRoomById,
    checkEligibiltyForInstantCashbackDiscount,
    fetchSingleWorkOrderById,
    getCancellationEligibility,
    convertToExpress,
}
    from "./work.order.controller";
export const WorkOrderRoutes: Router = express.Router();

// api/workOrder/createWorkOrder
WorkOrderRoutes.post("/createWorkOrder", verifyJwtToken, createWorkOrder);

// api/workOrder/fetchWorkOrdersByUserId
WorkOrderRoutes.post("/fetchWorkOrdersByUserId", verifyJwtToken, fetchWorkOrdersByUserId);

// api/workOrder/fetchChatRoomById
WorkOrderRoutes.post("/fetchChatRoomById", verifyJwtToken, fetchChatRoomById);

// api/workOrder/updateWorkOrderTransactionStatus
WorkOrderRoutes.post("/updateWorkOrderTransactionStatus", verifyJwtToken, updateWorkOrderTransactionStatus);

// api/workOrder/updateWorkOrderStatus
WorkOrderRoutes.post("/updateWorkOrderStatus", verifyJwtToken, updateWorkOrderStatus);

// api/workOrder/fetchWorkOrdersForEmployee
WorkOrderRoutes.post("/fetchWorkOrdersForEmployee", verifyJwtToken, fetchWorkOrdersForEmployee);

// api/workOrder/submitFeedback
WorkOrderRoutes.post("/submitFeedback", verifyJwtToken, submitFeedback);

// api/workOrder/checkEligibiltyForInstantCashbackDiscount
WorkOrderRoutes.post("/checkEligibiltyForInstantCashbackDiscount", verifyJwtToken, checkEligibiltyForInstantCashbackDiscount);

// api/workOrder/fetchSingleWorkOrderById
WorkOrderRoutes.post("/fetchSingleWorkOrderById", verifyJwtToken, fetchSingleWorkOrderById);

// api/workOrder/getCancellationEligibility
WorkOrderRoutes.get("/getCancellationEligibility", verifyJwtToken, getCancellationEligibility);

// api/workOrder/convertToExpress
WorkOrderRoutes.post("/convertToExpress", verifyJwtToken, convertToExpress);