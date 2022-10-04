"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminBannerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const admin_Banner_controller_1 = require("./admin.Banner.controller");
exports.AdminBannerRoutes = express_1.default.Router();
exports.AdminBannerRoutes.post("/fetchBanners", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.fetchBanners);
exports.AdminBannerRoutes.post("/createBanner", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.createBanner);
exports.AdminBannerRoutes.get("/fetchBannersPath", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.fetchBannersPath);
exports.AdminBannerRoutes.post("/updateBanners", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.updateBanners);
exports.AdminBannerRoutes.post("/fetchBannerWithId", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.fetchBannerWithId);
exports.AdminBannerRoutes.post("/setBannerStatus", verify_jwt_token_1.verifyJwtToken, admin_Banner_controller_1.setBannerStatus);
