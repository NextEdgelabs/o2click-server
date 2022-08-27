import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { updateViewState, fetchUserNotifcation, fetchUserNewNotifcation, fetchNewNotifcationCount } from "./notification.controller";

export const NotificationRoutes: Router = express.Router();


// //api/notification/createNotification
// NotificationRoutes.post("/createNotification", NotificationController.createNotification);

//api/notification/updateViewState
NotificationRoutes.post("/updateViewState", verifyJwtToken, updateViewState);

//api/notification/fetchUserNotifcation
NotificationRoutes.post(
    "/fetchUserNotifcation",
    verifyJwtToken,
    fetchUserNotifcation
);

//api/notification/fetchUserNewNotifcation
NotificationRoutes.post(
    "/fetchUserNewNotifcation",
    verifyJwtToken,
    fetchUserNewNotifcation
);

//api/notification/fetchNewNotifcationCount
NotificationRoutes.post(
    "/fetchNewNotifcationCount",
    verifyJwtToken,
    fetchNewNotifcationCount
);

// //api/notification/fetchAdminNewNotifcation
// NotificationRoutes.get("/fetchAdminNewNotifcation", NotificationController.fetchAdminNewNotifcation);

