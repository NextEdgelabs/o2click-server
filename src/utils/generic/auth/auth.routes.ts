import express, { Router } from "express";
import { verifyJwtToken } from "../../../utils/middleware/verify-jwt-token";
export const AuthRoutes: Router = express.Router();

import {
    sendOTPtoUser,
    verifyOTPofUser,
    resendOTPtoUser,
    isMobileNoExist, checkAndUpdateLastActiveTime, changes3url
} from "./auth.controllers";

// /api/auth/isMobileNoExist
AuthRoutes.post("/isMobileNoExist", isMobileNoExist);

// /api/auth/sendOTPtoUser
AuthRoutes.post("/sendOTPtoUser", sendOTPtoUser);

// /api/auth/verifyOTPofUser
AuthRoutes.post("/verifyOTPofUser", verifyOTPofUser);

// /api/auth/resendOTPtoUser
AuthRoutes.post("/resendOTPtoUser", resendOTPtoUser);

// /api/auth/checkAndUpdateLastActiveTime
AuthRoutes.post("/checkAndUpdateLastActiveTime", verifyJwtToken, checkAndUpdateLastActiveTime);

// /api/auth/changes3url
AuthRoutes.get("/changes3url", changes3url);
