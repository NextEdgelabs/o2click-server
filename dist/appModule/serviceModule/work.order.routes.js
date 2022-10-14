"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const work_order_controller_1 = require("./work.order.controller");
exports.WorkOrderRoutes = express_1.default.Router();
exports.WorkOrderRoutes.post("/createWorkOrder", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.createWorkOrder);
exports.WorkOrderRoutes.post("/fetchWorkOrdersByUserId", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.fetchWorkOrdersByUserId);
exports.WorkOrderRoutes.post("/fetchChatRoomById", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.fetchChatRoomById);
exports.WorkOrderRoutes.post("/updateWorkOrderTransactionStatus", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.updateWorkOrderTransactionStatus);
exports.WorkOrderRoutes.post("/updateWorkOrderStatus", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.updateWorkOrderStatus);
exports.WorkOrderRoutes.post("/fetchWorkOrdersForEmployee", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.fetchWorkOrdersForEmployee);
exports.WorkOrderRoutes.post("/submitFeedback", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.submitFeedback);
exports.WorkOrderRoutes.post("/checkEligibiltyForInstantCashbackDiscount", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.checkEligibiltyForInstantCashbackDiscount);
exports.WorkOrderRoutes.post("/fetchSingleWorkOrderById", verify_jwt_token_1.verifyJwtToken, work_order_controller_1.fetchSingleWorkOrderById);
