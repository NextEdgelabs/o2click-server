import express, { Router } from "express";
const app = express();

import { UserRoutes } from "./appModule/user/user.routes";
import { AppGeneralInfoRoutes } from "./appModule/appGeneralInfo/routes/appGeneralInfo.routes";
import { AdminAuthRoutes } from "./adminModule/adminAuth/adminAuth.route";
import { AuthRoutes } from "./utils/generic/auth/auth.routes";
import { ServiceRoutes } from "./appModule/serviceModule/service.routes";
import { AdminServiceRoutes } from "./adminModule/serviceRequestModule/serviceRequest.routes"
import { AppConfigRoutes } from "./appModule/appGeneralInfo/routes/appConfig.routes";
import { TransactionRoutes } from "./appModule/transactionModule/transaction.routes";
import { ChatRoutes } from "./appModule/chatModule/chat.routes";
import { AdminEmployeeRoutes } from "./adminModule/adminEmployeeModule/admin.Employee.routes";
import { AdminOurServiceRoutes } from "./adminModule/adminServicesModule/admin.Services.routes";
import { AdminUsersRoutes } from "./adminModule/adminUserModule/admin.users.routes"
import { WorkOrderRoutes } from "./appModule/serviceModule/work.order.routes";
import { NotificationRoutes } from "./appModule/notificationModule/notification.routes";


// *********************************** Admin Module Routes ***********************************

// api/adminAuth
app.use("/adminAuth", AdminAuthRoutes);

//api/adminservice
app.use("/adminService", AdminServiceRoutes);

//api/adminEmployee
app.use("/adminEmployee", AdminEmployeeRoutes);

// api/adminOurService
app.use("/adminOurService", AdminOurServiceRoutes);

// /api/adminUsers
app.use("/adminUsers", AdminUsersRoutes)


// *********************************** App Module Routes ***********************************

// api/auth
app.use("/auth", AuthRoutes);

// api/user
app.use("/user", UserRoutes);

// api/appConfig
app.use("/appConfig", AppConfigRoutes);

// api/appGeneralInfo
app.use("/appGeneralInfo", AppGeneralInfoRoutes);

// api/service
app.use("/service", ServiceRoutes);

// api/workOrder
app.use("/workOrder", WorkOrderRoutes);

// api/transaction
app.use("/transaction", TransactionRoutes);

// api/chat
app.use("/chat", ChatRoutes);

// api/notification
app.use("/notification", NotificationRoutes);



module.exports = app;
