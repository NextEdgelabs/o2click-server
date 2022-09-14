import express, { Router } from "express";
import { verifyJwtToken } from "../../utils/middleware/verify-jwt-token";
 import { fetchBanners, createBanner, fetchBannersPath, updateBanners, fetchBannerWithId, setBannerStatus} from "./admin.Banner.controller"
export const AdminBannerRoutes: Router = express.Router();

//  /api/adminBanner/fetchBanners
AdminBannerRoutes.post("/fetchBanners",verifyJwtToken, fetchBanners);

//  /api/adminBanner/createBanner
AdminBannerRoutes.post("/createBanner",verifyJwtToken, createBanner);

// /api/adminBanner/fetchBannersPath
AdminBannerRoutes.get("/fetchBannersPath",verifyJwtToken, fetchBannersPath);

// /api/adminBanner/updateBanners
AdminBannerRoutes.post("/updateBanners",verifyJwtToken, updateBanners);

// /api/adminBanner/fetchBannerWithId
AdminBannerRoutes.post("/fetchBannerWithId",verifyJwtToken, fetchBannerWithId);

// /api/adminBanner/setBannerStatus
AdminBannerRoutes.post("/setBannerStatus",verifyJwtToken, setBannerStatus);

