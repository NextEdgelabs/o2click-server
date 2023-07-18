import express, { Router } from "express";
const app = express();

import { UserRoutes } from "./appModule/user/user.routes";
import { AppGeneralInfoRoutes } from "./appModule/appGeneralInfo/routes/appGeneralInfo.routes";
import { AdminAuthRoutes } from "./adminModule/adminAuth/adminAuth.route";
import { AuthRoutes } from "./utils/generic/auth/auth.routes";
import { ServiceRoutes } from "./appModule/serviceModule/service.routes";
import { AdminWorkOrderRoutes } from "./adminModule/workOrderModule/workOrder.routes";
import { AppConfigRoutes } from "./appModule/appGeneralInfo/routes/appConfig.routes";
import { TransactionRoutes } from "./appModule/transactionModule/transaction.routes";
import { ChatRoutes } from "./appModule/chatModule/chat.routes";
import { AdminEmployeeRoutes } from "./adminModule/adminEmployeeModule/admin.Employee.routes";
import { AdminOurServiceRoutes } from "./adminModule/adminServicesModule/admin.Services.routes";
import { AdminUsersRoutes } from "./adminModule/adminUserModule/admin.users.routes";
import { NotificationRoutes } from "./appModule/notificationModule/notification.routes";
import { WorkOrderRoutes } from "./appModule/serviceModule/work.order.routes";
import { AdminConfigRoutes } from "./adminModule/adminConfigModule/admin.Config.routes";
import { AdminTransactionRoutes } from "./adminModule/adminTransactionModule/admin.Transaction.routes";
import { AdminBannerRoutes } from "./adminModule/adminBannerModule/admin.Banner.routes";
import { BannerRoutes } from "./appModule/bannerModule/banner.routes";
import { HolidayRoutes } from "./appModule/holidayModule/holiday.routes";
import { AdminWithdrawalRoutes } from "./adminModule/adminWithdrawalModule/adminWithdrawal.routes";
import { AdminDashboardRoutes } from "./adminModule/adminDashboardModule/adminDashboard.routes";
import { AdminNotificationRoutes } from "./adminModule/adminNotificationModule/admin.Notification.routes";
import { ReportRoutes } from "./adminModule/reportModule/report.routes";
import { FaqRoutes } from "./adminModule/faqModule/faq.routes";

// *********************************** Admin Module Routes ***********************************

// api/adminAuth
app.use("/adminAuth", AdminAuthRoutes);

//api/adminservice
app.use("/adminService", AdminWorkOrderRoutes);

//api/adminEmployee
app.use("/adminEmployee", AdminEmployeeRoutes);

// api/adminOurService
app.use("/adminOurService", AdminOurServiceRoutes);

// /api/adminUsers
app.use("/adminUsers", AdminUsersRoutes);

// /api/adminConfig
app.use("/adminConfig", AdminConfigRoutes);

// /api/adminTransaction
app.use("/adminTransaction", AdminTransactionRoutes);

// /api/adminBanner
app.use("/adminBanner", AdminBannerRoutes);

//  /api/adminWithdrawal
app.use("/adminWithdrawal", AdminWithdrawalRoutes);

// /api/adminDashboard
app.use("/adminDashboard", AdminDashboardRoutes);

//api/adminNotification
app.use("/adminNotification", AdminNotificationRoutes);

//api/report
app.use("/report", ReportRoutes);

// api/faq
app.use("/faq", FaqRoutes);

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

// api/banner
app.use("/banner", BannerRoutes);

// api/banner
app.use("/holiday", HolidayRoutes);

module.exports = app;
