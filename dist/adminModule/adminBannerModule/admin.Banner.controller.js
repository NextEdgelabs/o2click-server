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
exports.setBannerStatus = exports.fetchBannerWithId = exports.updateBanners = exports.createBanner = exports.fetchBannersPath = exports.fetchBanners = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const appConfig_model_1 = require("../../appModule/appGeneralInfo/model/appConfig.model");
const banner_model_1 = require("./../../appModule/bannerModule/banner.model");
const fetchBanners = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { searchString } = req.body;
        if (searchString == "") {
            var banners = yield banner_model_1.BannerModel.find({});
        }
        else {
            var banners = yield banner_model_1.BannerModel.find({
                $or: [
                    { link: { $regex: searchString, $options: "i" } },
                    { path: { $regex: searchString, $options: "i" } },
                ],
            });
        }
        console.log(banners);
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
        console.log(e);
        return res.status(200).json({
            success: false,
            error: e,
        });
    }
});
exports.fetchBanners = fetchBanners;
const fetchBannersPath = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.find({ type: "BannerPaths" });
        if (config) {
            return res.status(200).json({
                result: config,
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
exports.fetchBannersPath = fetchBannersPath;
const createBanner = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { link, path } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        if (req.files != null) {
            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(fileName, fileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    let extension = fileName.split(".")[fileName.split(".").length - 1];
                    if (extension == "mp3") {
                        req.body.audioNotes.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                        });
                    }
                    else {
                        req.body.documents.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                        });
                    }
                }
            }
            const imageUrl = req.body.documents[0].fileUrl;
            const newBanner = yield banner_model_1.BannerModel.create(Object.assign(Object.assign({}, req.body), { imageUrl: imageUrl }));
            if (newBanner) {
                return res.status(200).send({
                    message: "banner created successfully",
                    success: true,
                    result: newBanner,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to create the banner",
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Banner is not Uploaded correctly!",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to create the service",
            error: error,
        });
    }
});
exports.createBanner = createBanner;
const updateBanners = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { link, path, id } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        if (req.files != null) {
            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(fileName, fileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    let extension = fileName.split(".")[fileName.split(".").length - 1];
                    if (extension == "mp3") {
                        req.body.audioNotes.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                        });
                    }
                    else {
                        req.body.documents.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                        });
                    }
                }
            }
            const imageUrl = req.body.documents[0].fileUrl;
            const updatedBanner = yield banner_model_1.BannerModel.findByIdAndUpdate(id, Object.assign(Object.assign({}, req.body), { imageUrl: imageUrl }));
            if (updatedBanner) {
                return res.status(200).send({
                    message: "banner updated successfully",
                    success: true,
                    result: updatedBanner,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update the banner",
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Banner is not Uploaded correctly!",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update the service",
            error: error,
        });
    }
});
exports.updateBanners = updateBanners;
const fetchBannerWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const banner = yield banner_model_1.BannerModel.findOne({ _id: id });
        if (banner) {
            return res.status(200).send({
                message: "banner details fetched with id successfully",
                success: true,
                result: banner,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch banner details",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch banner requests",
            error: err,
        });
    }
});
exports.fetchBannerWithId = fetchBannerWithId;
const setBannerStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, status } = req.body;
        const bannerStatus = yield banner_model_1.BannerModel.findByIdAndUpdate(id, { isDeleted: status }, { new: true });
        if (bannerStatus) {
            return res.status(200).send({
                message: "Status Updated successfully",
                success: true,
                result: bannerStatus,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update status",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to update service",
            error: err,
        });
    }
});
exports.setBannerStatus = setBannerStatus;
