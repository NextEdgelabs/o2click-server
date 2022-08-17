import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllEmployee, assignTask, fetchAssignedEmployee, addEmployee, fetchEmployee } from "./admin.Employee.controller"
export const AdminEmployeeRoutes: Router = express.Router();

// api/adminEmployee/fetchAllEmployee
AdminEmployeeRoutes.post("/fetchAllEmployee", fetchAllEmployee);

// api/adminEmployee/assignTask
AdminEmployeeRoutes.post("/assignTask", assignTask);

//api/adminEmployee/fetchAssignedEmployee
AdminEmployeeRoutes.post("/fetchAssignedEmployee", fetchAssignedEmployee);

// /api/adminEmployee/addEmployee
AdminEmployeeRoutes.post("/addEmployee", addEmployee);

// /api/adminEmployee/fetchEmployee
AdminEmployeeRoutes.post("/fetchEmployee", fetchEmployee);