import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
 import { fetchBanners, createBanner, fetchBannersPath, updateBanners, fetchBannerWithId, setBannerStatus} from "./admin.Banner.controller"
export const AdminBannerRoutes: Router = express.Router();

//  /api/adminBanner/fetchBanners
AdminBannerRoutes.post("/fetchBanners", fetchBanners);

//  /api/adminBanner/createBanner
AdminBannerRoutes.post("/createBanner", createBanner);

// /api/adminBanner/fetchBannersPath
AdminBannerRoutes.get("/fetchBannersPath", fetchBannersPath);

// /api/adminBanner/updateBanners
AdminBannerRoutes.post("/updateBanners", updateBanners);

// /api/adminBanner/fetchBannerWithId
AdminBannerRoutes.post("/fetchBannerWithId", fetchBannerWithId);

// /api/adminBanner/setBannerStatus
AdminBannerRoutes.post("/setBannerStatus", setBannerStatus);

