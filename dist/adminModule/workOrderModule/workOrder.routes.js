"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminWorkOrderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const workOrder_controller_1 = require("./workOrder.controller");
exports.AdminWorkOrderRoutes = express_1.default.Router();
exports.AdminWorkOrderRoutes.get("/fetchworkOrderWithId/:workOrderId", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.fetchworkOrderWithId);
exports.AdminWorkOrderRoutes.get("/fetchExpressServiceCount", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.fetchExpressServiceCount);
exports.AdminWorkOrderRoutes.post("/fetchWorkOrders", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.fetchWorkOrders);
exports.AdminWorkOrderRoutes.get("/fetchSiteStats", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.fetchSiteStats);
exports.AdminWorkOrderRoutes.post("/updateEmployeeDueDate", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.updateEmployeeDueDate);
exports.AdminWorkOrderRoutes.post("/setFinalServiceStatus", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.setFinalServiceStatus);
exports.AdminWorkOrderRoutes.post("/setCompletedResponse", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.setCompletedResponse);
exports.AdminWorkOrderRoutes.post("/fetchPastServices", verify_jwt_token_1.verifyJwtToken, workOrder_controller_1.fetchPastServices);
