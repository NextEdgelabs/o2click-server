import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchNotification, redirectToNotification } from './admin.Notification.controller';
export const AdminNotificationRoutes: Router = express.Router();

// /api/adminNotification/fetchNotification
AdminNotificationRoutes.post('/fetchNotification',verifyJwtToken,fetchNotification);

// /api/adminNotification/redirectToNotification
AdminNotificationRoutes.post('/redirectToNotification',verifyJwtToken,redirectToNotification);