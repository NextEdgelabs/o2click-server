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
exports.fetchTransactionDetailsWithId = exports.fetchAllTransaction = void 0;
const transaction_model_1 = require("../../appModule/transactionModule/transaction.model");
const fetchAllTransaction = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const services = yield transaction_model_1.TransactionModel.find()
            .populate("customer")
            .populate("service")
            .populate("employee");
        if (services) {
            return res.status(200).send({
                message: "Transaction fetched successfully",
                success: true,
                result: services,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch transaction",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch transaction",
            error: error,
        });
    }
});
exports.fetchAllTransaction = fetchAllTransaction;
const fetchTransactionDetailsWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { transactionID } = req.params;
        const transaction = yield transaction_model_1.TransactionModel.findOne({ _id: transactionID })
            .populate("service")
            .populate("customer")
            .populate("employee");
        if (transaction) {
            return res.status(200).send({
                message: "Transcation details fetched with id successfully",
                success: true,
                result: transaction,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new transaction",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        });
    }
});
exports.fetchTransactionDetailsWithId = fetchTransactionDetailsWithId;
