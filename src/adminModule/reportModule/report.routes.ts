import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import {
  fetchAllReport,
  generateIndividualSectionReport,
} from "./report.controller";

export const ReportRoutes: Router = express.Router();

// api/report/generateIndividualSectionReport
ReportRoutes.post(
  "/generateIndividualSectionReport",
  verifyJwtToken,
  generateIndividualSectionReport
);

// api/report/fetchAllReport
ReportRoutes.post("/fetchAllReport", fetchAllReport);
