"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminEmployeeRoutes = void 0;
const express_1 = __importDefault(require("express"));
const admin_Employee_controller_1 = require("./admin.Employee.controller");
exports.AdminEmployeeRoutes = express_1.default.Router();
exports.AdminEmployeeRoutes.post("/fetchAllEmployee", admin_Employee_controller_1.fetchAllEmployee);
exports.AdminEmployeeRoutes.post("/assignTask", admin_Employee_controller_1.assignTask);
exports.AdminEmployeeRoutes.post("/fetchAssignedEmployee", admin_Employee_controller_1.fetchAssignedEmployee);
exports.AdminEmployeeRoutes.post("/addEmployee", admin_Employee_controller_1.addEmployee);
exports.AdminEmployeeRoutes.get("/fetchEmployeeDetailsWithId/:employeeId", admin_Employee_controller_1.fetchEmployeeDetailsWithId);
exports.AdminEmployeeRoutes.post("/updateEmployeeDetails", admin_Employee_controller_1.updateEmployeeDetails);
exports.AdminEmployeeRoutes.post("/fetchOrderWithEmployeeId", admin_Employee_controller_1.fetchOrderWithEmployeeId);
exports.AdminEmployeeRoutes.post("/fetchEmployee", admin_Employee_controller_1.fetchEmployee);
