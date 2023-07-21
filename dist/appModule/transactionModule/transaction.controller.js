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
const notification_1 = require("../notificationModule/notification");
const notification_controller_1 = require("../notificationModule/notification.controller");
const employee_model_1 = require("../employeeModule/employee.model");
function initializeTransaction(transactionData) {
    return __awaiter(this, void 0, void 0, function* () {
        const data = {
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
            rzpRefundId: transactionData.rzpRefundId,
            paidSuccesOn: transactionData.paidSuccesOn,
        };
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            let trans = yield transaction_model_1.TransactionModel.create(data);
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
        if (req.body.event.includes("payment") ||
            req.body.event.includes("order")) {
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
                    $inc: { walletBalance: -transaction.walletAmount },
                }, { new: true });
            }
            transaction.rzpPaymentId = entity.id;
            transaction.transactionStatus = transaction_model_1.TransactionStatus.SUCCESS;
            transaction.paidSuccesOn = new Date();
            transaction.save();
            console.log("transaction: " + transaction);
            const order = yield work_order_model_2.WorkOrderModel.findOne({
                rzpOrderId: { $in: [transaction.rzpOrderId] },
            });
            if (order) {
                if (order.convertToExpressTransactionStatus != null) {
                    order.convertToExpressTransactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
                    order.isUrgent = true;
                    let newDueDate = new Date();
                    newDueDate = new Date(newDueDate.setDate(newDueDate.getDate() + 1));
                    order.customerDueDate = newDueDate;
                    order.employeeDueDate = newDueDate;
                    let fcmTokens = [];
                    let receivers = {};
                    let employee;
                    if (order.manager) {
                        receivers.manager = order.manager;
                    }
                    if (order.employee) {
                        receivers.employee = order.employee;
                        employee = yield employee_model_1.EmployeeModel.findById(order.employee);
                        if (employee) {
                            fcmTokens = employee.fcmTokens;
                        }
                    }
                    const titleAndBody = {
                        title: `Service request converted to express`,
                        body: `Tap to view`,
                    };
                    let notificationDetails = Object.assign(Object.assign(Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: order._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: order._id, notificationData: {} }, titleAndBody), { remarks: "" }), receivers), { thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    if (employee || order.manager) {
                        if (employee && fcmTokens.length > 0) {
                            (0, notification_controller_1.sendPushNotification)(notificationDetails);
                        }
                        (0, notification_controller_1.createNotification)(notificationDetails);
                    }
                }
                else {
                    order.transactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
                    order.transactionId = transaction._id;
                }
                order.save();
                if (order.isUrgent == true &&
                    order.convertToExpressTransactionStatus == null) {
                    const titleAndBody = {
                        title: "New Express Work order",
                        body: `Tap to view`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                            featureId: order._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: order._id }, titleAndBody), { remarks: "", thumbnail: "", isUrgent: req.body.isUrgent, manager: order.manager, avatar: "", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
                else if (order.isUrgent == true &&
                    order.convertToExpressTransactionStatus != null) {
                    const titleAndBody = {
                        title: `Service request converted to express`,
                        body: `Tap to view`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                            featureId: order._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: order._id, notificationData: {} }, titleAndBody), { remarks: "", manager: order.manager, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
        }
        else if (req.body.event.includes("refund")) {
            console.log("REFUND WEBHOOK");
            const rzp_refund_id = req.body.payload.refund.entity.id;
            const rzp_order_id = req.body.payload.payment.entity.order_id;
            if (req.body.event == "refund.created") {
                console.log("REFUND CREATED");
                const workOrder = yield work_order_model_2.WorkOrderModel.findOneAndUpdate({ rzpOrderId: { $in: [rzp_order_id] } }, { transactionStatus: work_order_model_1.TransactionStatus.REFUNDPROCESSING });
            }
            else if (req.body.event == "refund.processed") {
                console.log("REFUND PROCESSED");
                const workOrder = yield work_order_model_2.WorkOrderModel.findOneAndUpdate({ rzpOrderId: { $in: rzp_order_id } }, {
                    transactionStatus: work_order_model_1.TransactionStatus.REFUNDCOMPLETED,
                    refundedOn: new Date(),
                });
                if (workOrder) {
                    const refundTransaction = yield initializeTransaction({
                        customer: workOrder.customer,
                        workOrder: workOrder._id,
                        service: workOrder.service,
                        transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
                        transactionType: transaction_model_1.TransactionType.CREDIT,
                        transactionMedium: workOrder.refundData["refundWallet"] > 0
                            ? transaction_model_1.TransactionMedium.HYBRID
                            : transaction_model_1.TransactionMedium.CASH,
                        transactionFor: transaction_model_1.TransactionFor.REFUND,
                        cashAmount: workOrder.refundData["refundCash"],
                        walletAmount: workOrder.refundData["refundWallet"],
                        totalAmount: workOrder.refundData["refundCash"] +
                            workOrder.refundData["refundWallet"],
                        rzpRefundId: rzp_refund_id,
                        paidSuccesOn: new Date(),
                    });
                    if (refundTransaction && workOrder.refundData["refundWallet"] > 0) {
                        yield customer_model_1.CustomerModel.findByIdAndUpdate(workOrder.customer, {
                            $inc: { walletBalance: workOrder.refundData["refundWallet"] },
                        });
                    }
                }
            }
        }
        console.log("updateTransactionStatus END");
        return res.status(200).json("payment saved");
    }
    catch (error) {
        return res.status(200).json("payment saved");
    }
});
exports.updateTransactionStatus = updateTransactionStatus;
function checkAndGiveCashback(workOrder) {
    return __awaiter(this, void 0, void 0, function* () {
        let cashbackTransaction;
        const today = new Date();
        let startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        let endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 2, 0, 0, 0, 0);
        if (lastMonth.getMonth() == workOrder.createdAt.getMonth() &&
            lastMonth.getFullYear() == workOrder.createdAt.getFullYear()) {
            startDate = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1, 0, 0, 0, 0);
            endDate = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0, 23, 59, 59, 0);
        }
        const previousOrders = yield work_order_model_2.WorkOrderModel.find({
            customer: workOrder.customer,
            createdAt: { $gt: startDate, $lt: endDate },
            cashbackGiven: false,
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
        }).sort({ createdAt: -1 });
        const cashbackConfig = yield appConfig_model_1.AppConfigModel.findOne({ type: "Cashback" });
        if (cashbackConfig &&
            previousOrders &&
            previousOrders.length >= cashbackConfig.value["orderCount"]) {
            let totalCashBackToGive = 0;
            let updateOrdersData = [];
            const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
            previousOrders.forEach((o) => {
                const cashbackForOrder = isPercent
                    ? (cashbackConfig.value["amountPerOrder"]["value"] * o.totalAmount) /
                        100
                    : cashbackConfig.value["amountPerOrder"]["value"];
                updateOrdersData.push({
                    _id: o._id,
                    cashbackForOrder: cashbackForOrder,
                });
                totalCashBackToGive += cashbackForOrder;
            });
            const cashbackUpdatedWalletCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(workOrder.customer, {
                $inc: { walletBalance: totalCashBackToGive },
            }, { new: true });
            if (cashbackUpdatedWalletCustomer) {
                for (let i = 0; i < updateOrdersData.length; i++) {
                    yield work_order_model_2.WorkOrderModel.findByIdAndUpdate(updateOrdersData[i]._id, {
                        cashbackGiven: true,
                        cashbackAmount: updateOrdersData[i].cashbackForOrder,
                    });
                }
                cashbackTransaction = yield initializeTransaction({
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
        const customer = yield customer_model_1.CustomerModel.findById(workOrder.customer);
        if (customer && cashbackTransaction) {
            const titleAndBody = {
                title: "O2 Cick",
                body: `You received a cashback of Rs. ${cashbackTransaction.totalAmount}`,
            };
            let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: customer.fcmTokens, data: {
                    featureId: cashbackTransaction._id,
                    type: notification_1.NotificationType.TRANSACTION,
                }, featureId: cashbackTransaction._id, notificationData: {} }, titleAndBody), { remarks: "", customer: customer._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
            (0, notification_controller_1.sendPushNotification)(notificationDetails);
            (0, notification_controller_1.createNotification)(notificationDetails);
        }
        return true;
    });
}
exports.checkAndGiveCashback = checkAndGiveCashback;
const fetchTransactionsByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userRole, startDate, endDate } = req.body;
        let transactions;
        if (userRole == message_model_1.UserRole.CUSTOMER) {
            transactions = yield transaction_model_1.TransactionModel.find({
                customer: req.body.user,
                $or: [
                    { transactionStatus: transaction_model_1.TransactionStatus.SUCCESS },
                    { transactionStatus: transaction_model_1.TransactionStatus.REFUNDED },
                ],
            })
                .sort({ createdAt: -1 })
                .populate("service");
        }
        else if (userRole == employee_model_1.EmployeeType.EMPLOYEE) {
            transactions = yield transaction_model_1.TransactionModel.find({
                employee: req.body.user,
                transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
            })
                .sort({ createdAt: -1 })
                .populate("service");
        }
        else {
            transactions = yield transaction_model_1.TransactionModel.find({
                admin: req.body.user,
                transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
            }).sort({ createdAt: -1 });
        }
        if (transactions) {
            return res.status(200).send({
                message: "Transactions fetched successfully",
                success: true,
                result: transactions,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch transactions",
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
                message: "Failed to send withdraw request",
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
