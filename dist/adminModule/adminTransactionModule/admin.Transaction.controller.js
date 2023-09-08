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
        const { filterObject, skip, limit } = req.body;
        var start = new Date();
        start.setHours(0, 0, 0, 0);
        var end = new Date();
        end.setHours(23, 59, 59, 999);
        let conditions = {};
        if (filterObject != null && filterObject != undefined) {
            if (filterObject["service_id"] != null &&
                filterObject["service_id"] != "") {
                conditions["service"] = filterObject["service_id"];
            }
            if (filterObject["TransactionStatus"] != null &&
                filterObject["TransactionStatus"] != "") {
                conditions["transactionStatus"] = filterObject["TransactionStatus"];
            }
            if (filterObject["amountStatus"] != null &&
                filterObject["amountStatus"] != "") {
                conditions["transactionType"] = filterObject["amountStatus"];
            }
            if (filterObject["fromOrTo"] != null &&
                filterObject["fromOrTo"] != "") {
                if (filterObject["fromOrTo"] == "User") {
                    conditions["customer"] = { $exists: 1 };
                }
                if (filterObject["fromOrTo"] == "Employee") {
                    conditions["employee"] = { $exists: 1 };
                }
            }
            if (filterObject["today"] != null && filterObject["today"] != "") {
                conditions["createdAt"] = { $gte: start, $lt: end };
            }
            if (filterObject["date"] != null && filterObject["date"] != "") {
                var start = new Date(filterObject["date"]);
                start.setHours(0, 0, 0, 0);
                var end = new Date(filterObject["date"]);
                end.setHours(23, 59, 59, 999);
                conditions["createdAt"] = { $gte: start, $lt: end };
            }
            if (filterObject["amountRange"] != null &&
                filterObject["amountRange"] != "") {
                if (filterObject["amountRange"] == "moreThan1200") {
                    conditions["totalAmount"] = { $gt: 1200 };
                }
                if (filterObject["amountRange"] == "1000-1200") {
                    conditions["totalAmount"] = { $gt: 1000, $lte: 1200 };
                }
                if (filterObject["amountRange"] == "400-1000") {
                    conditions["totalAmount"] = { $gt: 400, $lte: 1000 };
                }
                if (filterObject["amountRange"] == "lessThan400") {
                    conditions["totalAmount"] = { $lt: 400 };
                }
            }
        }
        const services = yield transaction_model_1.TransactionModel.find(conditions)
            .limit(limit).skip(skip)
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
