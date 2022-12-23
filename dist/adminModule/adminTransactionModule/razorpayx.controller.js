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
exports.fetchPayoutById = exports.createEmployeePayout = void 0;
const withdrawRequest_model_1 = require("./../../appModule/transactionModule/withdrawRequest.model");
const axios = require("axios").default;
const createEmployeePayout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { request_id } = req.body;
        const withdrawalRequest = yield withdrawRequest_model_1.WithdrawRequestModel.findById(request_id)
            .populate("employee");
        if (!withdrawalRequest) {
            res.status(200).send({
                success: false,
                message: 'Withdrawal request not found',
            });
        }
        else {
            const url = "https://api.razorpay.com/v1/payouts";
            const employee = withdrawalRequest.employee;
            var credentials = btoa(process.env.RAZORPAY_X_USERNAME + ':' + process.env.RAZORPAY_X_PASSWORD);
            var basicAuth = 'Basic ' + credentials;
            const headers = { 'Authorization': basicAuth, "Content-Type": "application/json" };
            const body = {
                "account_number": process.env.RAZORPAY_X_ACCOUNTNO,
                "amount": withdrawalRequest.amount * 100,
                "currency": "INR",
                "mode": "IMPS",
                "purpose": "payout",
                "fund_account": {
                    "account_type": "bank_account",
                    "bank_account": {
                        "name": employee.fullName,
                        "ifsc": employee.IFSCCode,
                        "account_number": employee.accountNumber
                    },
                    "contact": {
                        "name": employee.fullName,
                        "email": employee.email,
                        "contact": employee.phone,
                        "type": "employee",
                        "reference_id": employee._id,
                    }
                },
                "queue_if_low_balance": false,
                "reference_id": withdrawalRequest._id,
                "narration": "O2 Click employee payout",
            };
            yield axios.post(url, body, { headers: headers })
                .then(function (response) {
                return __awaiter(this, void 0, void 0, function* () {
                    if (response.data == null) {
                        res.status(200).send({
                            success: true,
                            message: 'Faild to create payout',
                        });
                    }
                    const data = response.data;
                    const updatedWithdrawRequest = yield withdrawRequest_model_1.WithdrawRequestModel.findByIdAndUpdate(request_id, {
                        payoutId: data['id'],
                        fundAccountId: data['fund_account_id'],
                        contactId: data['fund_account']['contact_id'],
                        accountType: data['fund_account']['account_type'],
                        bankAccount: data['fund_account']['bank_account'],
                        currency: data['currency'],
                        status: data['status'],
                        mode: data['mode'],
                        statusDetails: data['status_details'],
                        statusDetailsId: data['status_details_id'],
                        error: data['error'],
                    });
                    if (!updatedWithdrawRequest) {
                        res.status(200).send({
                            success: true,
                            message: 'Faild to create payout',
                        });
                    }
                    res.status(200).send({
                        success: true,
                        message: 'Payout created successfully',
                        result: updatedWithdrawRequest,
                    });
                });
            })
                .catch(function (error) {
                res.status(200).send({
                    success: true,
                    message: 'Faild to create payout',
                    error: error,
                });
            });
        }
    }
    catch (e) {
        res.status(400).send({
            success: false,
            message: 'Faild to create payout',
            error: e.message,
        });
    }
});
exports.createEmployeePayout = createEmployeePayout;
const fetchPayoutById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { request_id } = req.query;
        const withdrawalRequest = yield withdrawRequest_model_1.WithdrawRequestModel.findById(request_id)
            .populate("employee");
        if (!withdrawalRequest) {
            res.status(200).send({
                success: false,
                message: 'Withdrawal request not found',
            });
        }
        else {
            const url = `https://api.razorpay.com/v1/payouts/${withdrawalRequest.payoutId}`;
            const employee = withdrawalRequest.employee;
            var credentials = btoa(process.env.RAZORPAY_X_USERNAME + ':' + process.env.RAZORPAY_X_PASSWORD);
            var basicAuth = 'Basic ' + credentials;
            const headers = { 'Authorization': basicAuth, "Content-Type": "application/json" };
            yield axios.get(url, { headers: headers })
                .then(function (response) {
                if (response.data != null) {
                    const data = response.data;
                }
                res.status(200).send({
                    success: true,
                    message: 'Payout status checked successfully',
                    result: response.data,
                });
            })
                .catch(function (error) {
                res.status(200).send({
                    success: true,
                    employeeExists: true,
                    error: error,
                });
            });
        }
    }
    catch (e) {
        res.status(400).send({
            success: false,
            message: 'Faild to check payout status',
            error: e.message,
        });
    }
});
exports.fetchPayoutById = fetchPayoutById;
