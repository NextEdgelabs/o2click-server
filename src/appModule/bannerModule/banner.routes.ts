import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
import { fetchBanners } from "./banner.controller";
export const BannerRoutes: Router = express.Router();

//  /api/banner/fetchBanners
BannerRoutes.get("/fetchBanners", verifyJwtToken, fetchBanners);

