import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllServices ,AddServices,updateServices, setServiceStatus} from "./admin.Services.controller";

export const AdminOurServiceRoutes: Router = express.Router();

// /api/adminOurService/fetchAllServices
AdminOurServiceRoutes.post("/fetchAllServices",fetchAllServices);

// /api/adminOurService/AddServices
AdminOurServiceRoutes.post("/AddServices",AddServices);

// /api/adminOurService/updateServices
AdminOurServiceRoutes.post("/updateServices",updateServices);

// /api/adminOurService/setServiceStatus
AdminOurServiceRoutes.post("/setServiceStatus",setServiceStatus);
