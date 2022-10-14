import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { createHolidays, removeHoliday } from "./holiday.controller";

export const HolidayRoutes: Router = express.Router();

// /api/holiday/createHolidays
HolidayRoutes.post("/createHolidays", verifyJwtToken, createHolidays);

// /api/holiday/removeHoliday
HolidayRoutes.delete("/removeHoliday", verifyJwtToken, removeHoliday);


