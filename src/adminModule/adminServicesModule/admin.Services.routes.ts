import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchAllServices,fetchServiceWithId,rejectWorkOrder, AddServices,updateServices, setServiceStatus} from "./admin.Services.controller";

export const AdminOurServiceRoutes: Router = express.Router();

// /api/adminOurService/fetchAllServices
AdminOurServiceRoutes.post("/fetchAllServices",verifyJwtToken, fetchAllServices);

// /api/adminOurService/fetchServiceWithId
AdminOurServiceRoutes.get("/fetchServiceWithId/:id",verifyJwtToken, fetchServiceWithId);

// /api/adminOurService/AddServices
AdminOurServiceRoutes.post("/AddServices",verifyJwtToken, AddServices);

// /api/adminOurService/updateServices
AdminOurServiceRoutes.post("/updateServices",verifyJwtToken, updateServices);

// /api/adminOurService/setServiceStatus
AdminOurServiceRoutes.post("/setServiceStatus",verifyJwtToken, setServiceStatus);

// /api/adminOurService/rejectWorkOrder
AdminOurServiceRoutes.post("/rejectWorkOrder",verifyJwtToken, rejectWorkOrder);