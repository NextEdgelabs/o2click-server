import express, { Router } from "express";
const app = express();

import { UserRoutes } from "./appModule/user/user.routes";
import { AppGeneralInfoRoutes } from "./appModule/appGeneralInfo/routes/appGeneralInfo.routes";
import { AdminAuthRoutes } from "./adminModule/adminAuth/adminAuth.route";
import { AuthRoutes } from "./utils/generic/auth/auth.routes";
import { ServiceRoutes } from "./appModule/serviceModule/service.routes";


// *********************************** Admin Module Routes ***********************************

// api/adminAuth
app.use("/adminAuth", AdminAuthRoutes);


// *********************************** App Module Routes ***********************************

// api/auth
app.use("/auth", AuthRoutes);

// api/user
app.use("/user", UserRoutes);

// api/service
app.use("/service", ServiceRoutes);



module.exports = app;
