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
exports.fetchWithdrawalWithId = exports.fetchWithdrawalRequest = void 0;
const withdrawRequest_model_1 = require("../../appModule/transactionModule/withdrawRequest.model");
const fetchWithdrawalRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const withdrawRequest = yield withdrawRequest_model_1.WithdrawRequestModel.find({}).populate("employee");
        if (withdrawRequest) {
            return res.status(200).send({
                message: " withdrawRequests fetched successfully",
                success: true,
                result: withdrawRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch  withdrawRequests",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch withdrawRequests requests",
            error: err,
        });
    }
});
exports.fetchWithdrawalRequest = fetchWithdrawalRequest;
const fetchWithdrawalWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const withdrawalDetails = yield withdrawRequest_model_1.WithdrawRequestModel.findOne({
            _id: id,
        }).populate("employee");
        if (withdrawalDetails) {
            return res.status(200).send({
                message: "employee withdrawalDetails fetched with id successfully",
                success: true,
                result: withdrawalDetails,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch  withdrawalDetails",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch withdrawalDetails requests",
            error: err,
        });
    }
});
exports.fetchWithdrawalWithId = fetchWithdrawalWithId;
