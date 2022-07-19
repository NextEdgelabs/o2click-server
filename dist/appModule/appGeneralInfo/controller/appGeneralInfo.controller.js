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
exports.updateInfo = exports.fetchPolicy = exports.fetchInfo = exports.createInfo = void 0;
const errorResponse_1 = require("../../../utils/errorResponse");
const appGeneralInfo_model_1 = require("../model/appGeneralInfo.model");
const createInfo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    let generalInfo = yield appGeneralInfo_model_1.AppGeneralInfoModel.create(req.body);
    return res.status(200).send({
        message: "Success",
        type: true,
        result: generalInfo,
    });
});
exports.createInfo = createInfo;
const fetchInfo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { state } = body;
    const generalInfo = yield appGeneralInfo_model_1.AppGeneralInfoModel.findOne({ state: state });
    res.status(200).send({
        message: "Success",
        type: true,
        result: generalInfo,
    });
});
exports.fetchInfo = fetchInfo;
const fetchPolicy = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { state } = body;
    const generalInfo = yield appGeneralInfo_model_1.AppGeneralInfoModel.findOne({ state: state });
    res.status(200).send({
        message: "Success",
        type: true,
        result: generalInfo,
    });
});
exports.fetchPolicy = fetchPolicy;
const updateInfo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { infoId } = body;
    let generalInfo;
    generalInfo = yield appGeneralInfo_model_1.AppGeneralInfoModel.findById(infoId);
    if (!generalInfo) {
        return next(new errorResponse_1.ErrorResponse(`Info not found by this id:${infoId}`, 404));
    }
    generalInfo = yield appGeneralInfo_model_1.AppGeneralInfoModel.findByIdAndUpdate({ _id: infoId }, { content: req.body.content }, {
        new: true,
        runValidators: true,
    });
    res.status(200).send({
        message: "Success",
        type: true,
        result: generalInfo,
    });
});
exports.updateInfo = updateInfo;
