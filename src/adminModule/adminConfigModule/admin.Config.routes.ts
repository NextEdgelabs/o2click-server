import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchConfigInfo,updateConfigInfo,updateInfo,createInfo, fetchCashbackInfo,fetchPrivacyPolicy, updateCashbackInfo,fetchEmployeeCutInfo} from "./admin.Config.controller"
export const AdminConfigRoutes: Router = express.Router();

// api/adminConfig/fetchConfigInfo
AdminConfigRoutes.get("/fetchConfigInfo",verifyJwtToken, fetchConfigInfo);

// /api/adminConfig/updateConfigInfo
AdminConfigRoutes.post("/updateConfigInfo",verifyJwtToken, updateConfigInfo);

// /api/adminConfig/fetchCashbackInfo
AdminConfigRoutes.get("/fetchCashbackInfo",verifyJwtToken, fetchCashbackInfo);

// /api/adminConfig/fetchEmployeeCutInfo
AdminConfigRoutes.get("/fetchEmployeeCutInfo",verifyJwtToken, fetchEmployeeCutInfo);

// /api/adminConfig/updateCashbackInfo
AdminConfigRoutes.post("/updateCashbackInfo",verifyJwtToken, updateCashbackInfo);

// /api/adminConfig/fetchPrivacyPolicy
AdminConfigRoutes.get("/fetchPrivacyPolicy", fetchPrivacyPolicy);

// /api/adminConfig/createInfo
AdminConfigRoutes.post("/createInfo", createInfo);

// /api/adminConfig/updateInfo
AdminConfigRoutes.post("/updateInfo", updateInfo);
