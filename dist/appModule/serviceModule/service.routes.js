"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const service_controller_1 = require("./service.controller");
exports.ServiceRoutes = express_1.default.Router();
exports.ServiceRoutes.post("/createService", verify_jwt_token_1.verifyJwtToken, service_controller_1.createService);
exports.ServiceRoutes.post("/fetchAllServices", verify_jwt_token_1.verifyJwtToken, service_controller_1.fetchAllServices);
exports.ServiceRoutes.post("/createServiceRequest", verify_jwt_token_1.verifyJwtToken, service_controller_1.createServiceRequest);
exports.ServiceRoutes.post("/fetchServiceRequestsByUserId", verify_jwt_token_1.verifyJwtToken, service_controller_1.fetchServiceRequestsByUserId);
exports.ServiceRoutes.post("/updateServiceRequestTransactionStatus", verify_jwt_token_1.verifyJwtToken, service_controller_1.updateServiceRequestTransactionStatus);
exports.ServiceRoutes.post("/updateServiceRequestStatus", verify_jwt_token_1.verifyJwtToken, service_controller_1.updateServiceRequestStatus);
exports.ServiceRoutes.post("/fetchServiceRequestsForEmployee", verify_jwt_token_1.verifyJwtToken, service_controller_1.fetchServiceRequestsForEmployee);
