"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HolidayRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const holiday_controller_1 = require("./holiday.controller");
exports.HolidayRoutes = express_1.default.Router();
exports.HolidayRoutes.post("/createHolidays", verify_jwt_token_1.verifyJwtToken, holiday_controller_1.createHolidays);
exports.HolidayRoutes.delete("/removeHoliday", verify_jwt_token_1.verifyJwtToken, holiday_controller_1.removeHoliday);
