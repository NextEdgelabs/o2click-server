import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllEmployee, assignTask, fetchAssignedEmployee,fetchAllServices, addEmployee, fetchEmployee ,fetchEmployeeDetailsWithId, updateEmployeeDetails, fetchOrderWithEmployeeId} from "./admin.Employee.controller"
export const AdminEmployeeRoutes: Router = express.Router();

// api/adminEmployee/fetchAllEmployee
AdminEmployeeRoutes.post("/fetchAllEmployee", fetchAllEmployee);

// api/adminEmployee/assignTask
AdminEmployeeRoutes.post("/assignTask", assignTask);

// /api/adminEmployee/fetchAllServices
AdminEmployeeRoutes.get("/fetchAllServices",fetchAllServices);

//api/adminEmployee/fetchAssignedEmployee
AdminEmployeeRoutes.post("/fetchAssignedEmployee", fetchAssignedEmployee);

// /api/adminEmployee/addEmployee
AdminEmployeeRoutes.post("/addEmployee", addEmployee);

// /api/adminEmployee/fetchEmployeeDetailsWithId
AdminEmployeeRoutes.get("/fetchEmployeeDetailsWithId/:employeeId", fetchEmployeeDetailsWithId);

// /api/adminEmployee/updateEmployeeDetails
AdminEmployeeRoutes.post("/updateEmployeeDetails", updateEmployeeDetails);

// /api/adminEmployee/fetchOrderWithEmployeeId
AdminEmployeeRoutes.post("/fetchOrderWithEmployeeId", fetchOrderWithEmployeeId);

// /api/adminEmployee/fetchEmployee
AdminEmployeeRoutes.post("/fetchEmployee", fetchEmployee);


