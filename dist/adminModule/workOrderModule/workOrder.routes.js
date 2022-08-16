"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminWorkOrderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const workOrder_controller_1 = require("./workOrder.controller");
exports.AdminWorkOrderRoutes = express_1.default.Router();
exports.AdminWorkOrderRoutes.get("/fetchworkOrderWithId/:workOrderId", workOrder_controller_1.fetchworkOrderWithId);
exports.AdminWorkOrderRoutes.post("/fetchNewRequest", workOrder_controller_1.fetchNewRequest);
exports.AdminWorkOrderRoutes.post("/fetchAssignedRequest", workOrder_controller_1.fetchAssignedRequest);
exports.AdminWorkOrderRoutes.post("/fetchInprogressRequest", workOrder_controller_1.fetchInprogressRequest);
exports.AdminWorkOrderRoutes.get("/fetchOverdueRequest", workOrder_controller_1.fetchOverdueRequest);
exports.AdminWorkOrderRoutes.post("/fetchCompletedRequest", workOrder_controller_1.fetchCompletedRequest);
exports.AdminWorkOrderRoutes.post("/setFinalServiceStatus", workOrder_controller_1.setFinalServiceStatus);
exports.AdminWorkOrderRoutes.post("/setCompletedResponse", workOrder_controller_1.setCompletedResponse);
