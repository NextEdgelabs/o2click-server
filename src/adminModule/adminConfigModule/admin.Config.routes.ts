import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchConfigInfo,updateConfigInfo} from "./admin.Config.controller"
export const AdminConfigRoutes: Router = express.Router();

// api/adminConfig/fetchConfigInfo
AdminConfigRoutes.get("/fetchConfigInfo", fetchConfigInfo);

// /api/adminConfig/updateConfigInfo
AdminConfigRoutes.post("/updateConfigInfo", updateConfigInfo);