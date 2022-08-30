"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchBanners = void 0;
const banner_model_1 = require("./banner.model");
const fetchBanners = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const banners = yield banner_model_1.BannerModel.find({ isDeleted: false });
        if (banners) {
            return res.status(200).json({
                result: banners,
                success: true,
            });
        }
        else {
            return res.status(200).json({
                success: false,
            });
        }
    }
    catch (e) {
        return res.status(200).json({
            success: false,
            error: e,
        });
    }
});
exports.fetchBanners = fetchBanners;
