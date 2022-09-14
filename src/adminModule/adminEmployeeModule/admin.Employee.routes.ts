import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllEmployee, assignTask, fetchAssignedEmployee,fetchAllServices, addEmployee, fetchEmployee ,fetchEmployeeDetailsWithId, updateEmployeeDetails, fetchOrderWithEmployeeId} from "./admin.Employee.controller"
export const AdminEmployeeRoutes: Router = express.Router();

// api/adminEmployee/fetchAllEmployee
AdminEmployeeRoutes.post("/fetchAllEmployee",verifyJwtToken, fetchAllEmployee);

// api/adminEmployee/assignTask
AdminEmployeeRoutes.post("/assignTask",verifyJwtToken, assignTask);

// /api/adminEmployee/fetchAllServices
AdminEmployeeRoutes.get("/fetchAllServices",verifyJwtToken,fetchAllServices);

//api/adminEmployee/fetchAssignedEmployee
AdminEmployeeRoutes.post("/fetchAssignedEmployee",verifyJwtToken, fetchAssignedEmployee);

// /api/adminEmployee/addEmployee
AdminEmployeeRoutes.post("/addEmployee",verifyJwtToken, addEmployee);

// /api/adminEmployee/fetchEmployeeDetailsWithId
AdminEmployeeRoutes.get("/fetchEmployeeDetailsWithId/:employeeId",verifyJwtToken, fetchEmployeeDetailsWithId);

// /api/adminEmployee/updateEmployeeDetails
AdminEmployeeRoutes.post("/updateEmployeeDetails",verifyJwtToken, updateEmployeeDetails);

// /api/adminEmployee/fetchOrderWithEmployeeId
AdminEmployeeRoutes.post("/fetchOrderWithEmployeeId",verifyJwtToken, fetchOrderWithEmployeeId);

// /api/adminEmployee/fetchEmployee
AdminEmployeeRoutes.post("/fetchEmployee",verifyJwtToken, fetchEmployee);


