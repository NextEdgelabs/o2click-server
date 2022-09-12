"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminBannerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const admin_Banner_controller_1 = require("./admin.Banner.controller");
exports.AdminBannerRoutes = express_1.default.Router();
exports.AdminBannerRoutes.post("/fetchBanners", admin_Banner_controller_1.fetchBanners);
exports.AdminBannerRoutes.post("/createBanner", admin_Banner_controller_1.createBanner);
exports.AdminBannerRoutes.get("/fetchBannersPath", admin_Banner_controller_1.fetchBannersPath);
exports.AdminBannerRoutes.post("/updateBanners", admin_Banner_controller_1.updateBanners);
exports.AdminBannerRoutes.post("/fetchBannerWithId", admin_Banner_controller_1.fetchBannerWithId);
exports.AdminBannerRoutes.post("/setBannerStatus", admin_Banner_controller_1.setBannerStatus);
