"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BannerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const banner_controller_1 = require("./banner.controller");
exports.BannerRoutes = express_1.default.Router();
exports.BannerRoutes.get("/fetchBanners", verify_jwt_token_1.verifyJwtToken, banner_controller_1.fetchBanners);
