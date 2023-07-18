import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllEmployee,generateEmployeeReport, assignTask,changeEmployeeStatus,deleteEmployee, fetchAssignedEmployee,fetchAllServices,removeProfileImage,fetchLoginUser,changeProfileImage, addEmployee, fetchEmployee ,fetchEmployeeDetailsWithId, updateEmployeeDetails,updateProfileDetails, fetchOrderWithEmployeeId} from "./admin.Employee.controller"
export const AdminEmployeeRoutes: Router = express.Router();

// api/adminEmployee/fetchAllEmployee
AdminEmployeeRoutes.post("/fetchAllEmployee",verifyJwtToken, fetchAllEmployee);

// api/adminEmployee/assignTask
AdminEmployeeRoutes.post("/assignTask",verifyJwtToken, assignTask);

// /api/adminEmployee/fetchAllServices
AdminEmployeeRoutes.get("/fetchAllServices",verifyJwtToken,fetchAllServices);

// /api/adminEmployee/deleteEmployee
AdminEmployeeRoutes.get("/deleteEmployee/:id",verifyJwtToken,deleteEmployee);

// /api/adminEmployee/changeEmployeeStatus
AdminEmployeeRoutes.post("/changeEmployeeStatus",verifyJwtToken,changeEmployeeStatus);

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

// /api/adminEmployee/fetchLoginUser
AdminEmployeeRoutes.post("/fetchLoginUser",verifyJwtToken, fetchLoginUser);

// '/api/adminEmployee/changeProfileImage'
AdminEmployeeRoutes.post("/changeProfileImage",verifyJwtToken, changeProfileImage);

// /api/adminEmployee/removeProfileImage
AdminEmployeeRoutes.post("/removeProfileImage",verifyJwtToken, removeProfileImage);

// /api/adminEmployee/updateProfileDetails
AdminEmployeeRoutes.post("/updateProfileDetails",verifyJwtToken, updateProfileDetails);

// /api/adminEmployee/generateEmployeeReport
AdminEmployeeRoutes.post("/generateEmployeeReport",verifyJwtToken, generateEmployeeReport);