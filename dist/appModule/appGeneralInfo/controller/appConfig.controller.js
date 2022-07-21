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
exports.fetchCommonAppConfig = exports.fetchAppConfig = exports.insertAppConfig = void 0;
const appConfig_model_1 = require("../model/appConfig.model");
const insertAppConfig = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    if (req.body.type == "FAQ") {
        req.body.value = JSON.stringify(req.body.value);
    }
    let data = yield appConfig_model_1.AppConfigModel.create(req.body);
    if (data) {
        res.status(200).json({
            message: "Details added successfully",
            detail: data,
            type: true,
        });
    }
    else {
        res.status(500).json({
            message: "Error adding Details",
            type: false,
        });
    }
});
exports.insertAppConfig = insertAppConfig;
const fetchAppConfig = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.findOne({
            type: req.body.type,
        });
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
exports.fetchAppConfig = fetchAppConfig;
const fetchCommonAppConfig = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const config = yield appConfig_model_1.AppConfigModel.find({
        commonType: req.body.commonType,
    });
    res.status(200).json({
        result: config,
        success: true,
    });
});
exports.fetchCommonAppConfig = fetchCommonAppConfig;
