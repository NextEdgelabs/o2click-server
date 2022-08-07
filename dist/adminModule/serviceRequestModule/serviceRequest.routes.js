"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminServiceRoutes = void 0;
const express_1 = __importDefault(require("express"));
const serviceRequest_controller_1 = require("./serviceRequest.controller");
exports.AdminServiceRoutes = express_1.default.Router();
exports.AdminServiceRoutes.post("/fetchNewRequest", serviceRequest_controller_1.fetchNewRequest);
exports.AdminServiceRoutes.post("/fetchAssignedRequest", serviceRequest_controller_1.fetchAssignedRequest);
exports.AdminServiceRoutes.post("/fetchInprogressRequest", serviceRequest_controller_1.fetchInprogressRequest);
exports.AdminServiceRoutes.get("/fetchOverdueRequest", serviceRequest_controller_1.fetchOverdueRequest);
exports.AdminServiceRoutes.post("/fetchCompletedRequest", serviceRequest_controller_1.fetchCompletedRequest);
exports.AdminServiceRoutes.post("/setFinalServiceStatus", serviceRequest_controller_1.setFinalServiceStatus);
