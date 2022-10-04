"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminEmployeeRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Employee_controller_1 = require("./admin.Employee.controller");
exports.AdminEmployeeRoutes = express_1.default.Router();
exports.AdminEmployeeRoutes.post("/fetchAllEmployee", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchAllEmployee);
exports.AdminEmployeeRoutes.post("/assignTask", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.assignTask);
exports.AdminEmployeeRoutes.get("/fetchAllServices", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchAllServices);
exports.AdminEmployeeRoutes.post("/fetchAssignedEmployee", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchAssignedEmployee);
exports.AdminEmployeeRoutes.post("/addEmployee", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.addEmployee);
exports.AdminEmployeeRoutes.get("/fetchEmployeeDetailsWithId/:employeeId", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchEmployeeDetailsWithId);
exports.AdminEmployeeRoutes.post("/updateEmployeeDetails", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.updateEmployeeDetails);
exports.AdminEmployeeRoutes.post("/fetchOrderWithEmployeeId", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchOrderWithEmployeeId);
exports.AdminEmployeeRoutes.post("/fetchEmployee", verify_jwt_token_1.verifyJwtToken, admin_Employee_controller_1.fetchEmployee);
