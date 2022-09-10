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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWithdrawRequest = exports.fetchTransactionsByUserId = exports.checkAndGiveCashback = exports.updateTransactionStatus = exports.initializeTransaction = void 0;
const razorpay_1 = __importDefault(require("razorpay"));
const transaction_model_1 = require("./transaction.model");
const work_order_model_1 = require("./../serviceModule/work.order.model");
const work_order_model_2 = require("../serviceModule/work.order.model");
const withdrawRequest_model_1 = require("./withdrawRequest.model");
const message_model_1 = require("../chatModule/message.model");
const customer_model_1 = require("../customerModule/customer.model");
const appConfig_model_1 = require("../appGeneralInfo/model/appConfig.model");
function initializeTransaction(transactionData) {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            let trans = yield transaction_model_1.TransactionModel.create({
                customer: transactionData.customer,
                employee: transactionData.employee,
                service: transactionData.service,
                workOrder: transactionData.workOrder,
                rzpOrderId: transactionData.razorPayId,
                transactionStatus: transactionData.transactionStatus,
                transactionType: transactionData.transactionType,
                transactionFor: transactionData.transactionFor,
                transactionMedium: transactionData.transactionMedium,
                totalAmount: transactionData.totalAmount,
                cashAmount: transactionData.cashAmount,
                walletAmount: transactionData.walletAmount,
            });
            if (!trans) {
                rej(null);
            }
            else {
                res(trans);
            }
        }));
    });
}
exports.initializeTransaction = initializeTransaction;
const updateTransactionStatus = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log("updateTransactionStatus START");
        const secret = process.env.RAZOR_PAY_WEBHOOKS_SECRET;
        const reqBody = JSON.stringify(req.body);
        const signature = req.headers["x-razorpay-signature"];
        console.log("payment started");
        console.log(signature);
        console.log(razorpay_1.default.validateWebhookSignature(reqBody, signature, secret));
        if (!razorpay_1.default.validateWebhookSignature(reqBody, signature, secret)) {
            return res.status(200).json("Not a valid razorpay request");
        }
        const entity = req.body.payload.payment.entity;
        if (entity == undefined || entity == null) {
            return res.status(200).json("Invalid Response. NO Entity received");
        }
        const transactionResponse = yield transaction_model_1.TransactionModel.findOne({
            rzpPaymentId: entity.id,
        });
        if (transactionResponse) {
            console.log("duplicate request");
            return res.status(200).json("duplicate request");
        }
        if (entity.status != "authorized") {
            console.log("error response");
            return res.status(200).json("Bad request");
        }
        const transaction = yield transaction_model_1.TransactionModel.findOne({
            rzpOrderId: entity.order_id,
        });
        if (!transaction) {
            console.log("transaction not found");
            return res.status(200).json("transaction not found");
        }
        if (transaction.transactionFor == transaction_model_1.TransactionFor.WORKORDER) {
            const customer = yield customer_model_1.CustomerModel.findByIdAndUpdate(transaction.customer, {
                $inc: { walletBalance: -transaction.walletAmount }
            }, { new: true });
        }
        transaction.rzpPaymentId = entity.id;
        transaction.transactionStatus = transaction_model_1.TransactionStatus.SUCCESS;
        transaction.paidSuccesOn = new Date();
        transaction.save();
        console.log("transaction: " + transaction);
        const order = yield work_order_model_2.WorkOrderModel.findOneAndUpdate({ rzpOrderId: transaction.rzpOrderId }, { transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, transactionId: transaction._id }, { new: true, runValidators: true });
        if (transaction.transactionFor == transaction_model_1.TransactionFor.WORKORDER) {
            const cashbackResponse = yield checkAndGiveCashback(order, false);
        }
        console.log("updateTransactionStatus END");
        return res.status(200).json("payment saved");
    }
    catch (error) {
        return res.status(200).json("payment saved");
    }
});
exports.updateTransactionStatus = updateTransactionStatus;
function checkAndGiveCashback(workOrder, fromCreateWorkOrder) {
    return __awaiter(this, void 0, void 0, function* () {
        const today = new Date();
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
        const previousOrders = yield work_order_model_2.WorkOrderModel.find({
            customer: workOrder.customer,
            createdAt: { $gt: startDate, $lt: endDate },
            cashbackGiven: false,
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED
        }).sort({ createdAt: -1 });
        const cashbackConfig = yield appConfig_model_1.AppConfigModel.findOne({ type: "Cashback" });
        if (cashbackConfig && previousOrders && previousOrders.length >= (cashbackConfig.value["orderCount"] - 1)) {
            previousOrders.push(workOrder);
            let totalCashBackToGive = 0;
            let updateOrdersData = [];
            const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
            previousOrders.forEach((o) => {
                const cashbackForOrder = isPercent ?
                    ((cashbackConfig.value["amountPerOrder"]["value"] * o.totalAmount) / 100)
                    : cashbackConfig.value["amountPerOrder"]["value"];
                updateOrdersData.push({
                    _id: o._id,
                    cashbackForOrder: cashbackForOrder
                });
                totalCashBackToGive += cashbackForOrder;
            });
            const cashbackUpdatedWalletCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(workOrder.customer, {
                $inc: { walletBalance: totalCashBackToGive }
            }, { new: true });
            if (cashbackUpdatedWalletCustomer) {
                for (let i = 0; i < updateOrdersData.length; i++) {
                    yield work_order_model_2.WorkOrderModel.findByIdAndUpdate(updateOrdersData[i]._id, {
                        cashbackGiven: true,
                        cashbackAmount: updateOrdersData[i].cashbackForOrder,
                    });
                }
                const cashbackTransaction = yield initializeTransaction({
                    customer: workOrder.customer,
                    transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
                    transactionType: transaction_model_1.TransactionType.CREDIT,
                    transactionMedium: transaction_model_1.TransactionMedium.WALLET,
                    transactionFor: transaction_model_1.TransactionFor.CASHBACK,
                    cashAmount: 0,
                    walletAmount: totalCashBackToGive,
                    totalAmount: totalCashBackToGive,
                });
            }
        }
        return true;
    });
}
exports.checkAndGiveCashback = checkAndGiveCashback;
const fetchTransactionsByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userRole, startDate, endDate } = req.body;
        let transactions;
        let dailyAmount = 0;
        let monthlyAmount = 0;
        if (userRole == message_model_1.UserRole.CUSTOMER) {
            transactions = yield transaction_model_1.TransactionModel.find({ customer: req.body.user, transactionStatus: transaction_model_1.TransactionStatus.SUCCESS }).sort({ createdAt: -1 })
                .populate('service');
        }
        else if (userRole == message_model_1.UserRole.EMPLOYEE) {
            transactions = yield transaction_model_1.TransactionModel.find({ employee: req.body.user, transactionStatus: transaction_model_1.TransactionStatus.SUCCESS, createdAt: { $gt: startDate, $lt: endDate } }).sort({ createdAt: -1 });
        }
        else {
            transactions = yield transaction_model_1.TransactionModel.find({ admin: req.body.user, transactionStatus: transaction_model_1.TransactionStatus.SUCCESS }).sort({ createdAt: -1 });
        }
        if (userRole == message_model_1.UserRole.EMPLOYEE) {
            let earningsStartDate = new Date(new Date().setHours(0, 0, 0, 0));
            let earningsEndTime = new Date(new Date().setHours(23, 59, 59, 59));
            const todaysTransactions = yield transaction_model_1.TransactionModel.find({ employee: req.body.user, transactionStatus: transaction_model_1.TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
            if (todaysTransactions) {
                todaysTransactions.forEach((transaction) => {
                    if (transaction.transactionType == transaction_model_1.TransactionType.CREDIT) {
                        dailyAmount += transaction.totalAmount;
                    }
                });
            }
            const date = new Date();
            earningsStartDate = new Date(date.getFullYear(), date.getMonth() - 1, date.getDay());
            earningsEndTime = new Date(date.setHours(23, 59, 59, 59));
            const monthlyTransactions = yield transaction_model_1.TransactionModel.find({ employee: req.body.user, transactionStatus: transaction_model_1.TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
            if (monthlyTransactions) {
                monthlyTransactions.forEach((transaction) => {
                    if (transaction.transactionType == transaction_model_1.TransactionType.CREDIT) {
                        monthlyAmount += transaction.totalAmount;
                    }
                });
            }
        }
        if (transactions) {
            return res.status(200).send({
                message: "Transactions fetched successfully",
                success: true,
                result: transactions,
                dailyAmount: dailyAmount,
                monthlyAmount: monthlyAmount
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch transactions"
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch transactions",
            error: error,
        });
    }
});
exports.fetchTransactionsByUserId = fetchTransactionsByUserId;
const createWithdrawRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user } = req.body;
        req.body.employee = user;
        const withdrawRequest = yield withdrawRequest_model_1.WithdrawRequestModel.create(Object.assign({}, req.body));
        if (withdrawRequest) {
            return res.status(200).send({
                message: "Withdraw request sent successfully",
                success: true,
                result: withdrawRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to send withdraw request"
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send withdraw request",
            error: error,
        });
    }
});
exports.createWithdrawRequest = createWithdrawRequest;
