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
exports.updateInfo = exports.createInfo = exports.fetchPrivacyPolicy = exports.updateCashbackInfo = exports.fetchEmployeeCutInfo = exports.fetchCashbackInfo = exports.updateConfigInfo = exports.fetchConfigInfo = void 0;
const errorResponse_1 = require("../../utils/errorResponse");
const appConfig_model_1 = require("../../appModule/appGeneralInfo/model/appConfig.model");
const fetchConfigInfo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.find({
            $or: [{ type: "Razorpay" }, { type: "Tax" }],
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
exports.fetchConfigInfo = fetchConfigInfo;
const updateConfigInfo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { razorpay_id, tax_id, tax, id, isPercent, employeeCut, employeeCut_id, } = req.body;
        let value = {
            cut: employeeCut,
            isPercent: isPercent,
        };
        const updatedRezorpay = yield appConfig_model_1.AppConfigModel.findByIdAndUpdate(razorpay_id, { value: id }, { new: true });
        const updatedTax = yield appConfig_model_1.AppConfigModel.findByIdAndUpdate(tax_id, { value: tax }, { new: true });
        const updatedEmployeeCut = yield appConfig_model_1.AppConfigModel.findByIdAndUpdate(employeeCut_id, { value: value }, { new: true });
        if (updatedRezorpay && updatedTax) {
            return res.status(200).send({
                message: "Config Updated successfully",
                success: true,
                result: {
                    updatedRezorpay,
                    updatedTax,
                    updatedEmployeeCut,
                },
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update Config",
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
exports.updateConfigInfo = updateConfigInfo;
const fetchCashbackInfo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.find({ commonType: "Cashback" });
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
exports.fetchCashbackInfo = fetchCashbackInfo;
const fetchEmployeeCutInfo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.find({ commonType: "EmployeeCut" });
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
exports.fetchEmployeeCutInfo = fetchEmployeeCutInfo;
const updateCashbackInfo = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, isPercent, cashBack, orderCount, withinMonths } = req.body;
        let value = {
            orderCount: parseInt(orderCount),
            withinMonths: withinMonths,
            amountPerOrder: {
                isPercent: isPercent,
                value: parseInt(cashBack),
            },
        };
        const updateCashbackInfo = yield appConfig_model_1.AppConfigModel.findByIdAndUpdate(id, { value: value }, { new: true });
        if (updateCashbackInfo) {
            return res.status(200).send({
                message: "Config Updated successfully",
                success: true,
                result: updateCashbackInfo,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update config",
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
exports.updateCashbackInfo = updateCashbackInfo;
const fetchPrivacyPolicy = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const config = yield appConfig_model_1.AppConfigModel.find({
            $or: [{ type: "PrivacyPolicy" }],
        });
        if (config) {
            return res.status(200).json({
                result: config,
                message: "Privacy Policy fetched successfully",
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
            message: "Failed to fetch Privacy Policy",
            error: e,
        });
    }
});
exports.fetchPrivacyPolicy = fetchPrivacyPolicy;
const createInfo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    let config = yield appConfig_model_1.AppConfigModel.create(req.body);
    return res.status(200).send({
        message: "Success",
        success: true,
        result: config,
    });
});
exports.createInfo = createInfo;
const updateInfo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id, value } = req.body;
    let config;
    config = yield appConfig_model_1.AppConfigModel.findById(id);
    if (!config) {
        return next(new errorResponse_1.ErrorResponse(`Info not found by this id:${id}`, 404));
    }
    config = yield appConfig_model_1.AppConfigModel.findByIdAndUpdate({ _id: id }, { value: value }, {
        new: true,
        runValidators: true,
    });
    res.status(200).send({
        message: "Success",
        success: true,
        result: config,
    });
});
exports.updateInfo = updateInfo;
