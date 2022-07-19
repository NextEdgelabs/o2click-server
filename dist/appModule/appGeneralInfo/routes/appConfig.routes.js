"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppConfigRoutes = void 0;
const express = require("express");
const appConfig_controller_1 = require("../controller/appConfig.controller");
exports.AppConfigRoutes = express.Router();
exports.AppConfigRoutes.post("/insertAppConfig", appConfig_controller_1.insertAppConfig);
exports.AppConfigRoutes.post("/fetchAppConfig", appConfig_controller_1.fetchAppConfig);
exports.AppConfigRoutes.post("/fetchCommonAppConfig", appConfig_controller_1.fetchCommonAppConfig);
