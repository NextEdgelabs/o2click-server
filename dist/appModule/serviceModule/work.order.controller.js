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
exports.convertToExpress = exports.getCancellationEligibility = exports.checkEligibiltyForInstantCashbackDiscount = exports.submitFeedback = exports.fetchWorkOrdersForEmployee = exports.updateWorkOrderStatus = exports.fetchSingleWorkOrderById = exports.updateWorkOrderTransactionStatus = exports.fetchChatRoomById = exports.fetchWorkOrdersByUserId = exports.createWorkOrder = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const work_order_model_1 = require("./work.order.model");
const config_1 = require("../../config");
const transaction_controller_1 = require("../transactionModule/transaction.controller");
const transaction_model_1 = require("../transactionModule/transaction.model");
const chatroom_model_1 = require("../chatModule/chatroom.model");
const employee_model_1 = require("../employeeModule/employee.model");
const message_model_1 = require("../chatModule/message.model");
const appConfig_model_1 = require("../appGeneralInfo/model/appConfig.model");
const customer_model_1 = require("../customerModule/customer.model");
const axios_1 = __importDefault(require("axios"));
const holiday_model_1 = require("../holidayModule/holiday.model");
const notification_1 = require("../notificationModule/notification");
const notification_controller_1 = require("../notificationModule/notification.controller");
const createWorkOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, service, totalAmount, walletAmount, cashAmount } = req.body;
        let { dueDate } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        req.body.customer = user;
        req.body.price = JSON.parse(req.body.price);
        req.body.address = JSON.parse(req.body.address);
        req.body.isUrgent = JSON.parse(req.body.isUrgent);
        req.body.cashbackAmount = Number(req.body.cashbackAmount);
        req.body.cashbackGiven = JSON.parse(req.body.cashbackGiven);
        req.body.wasInstantCashback = JSON.parse(req.body.wasInstantCashback);
        dueDate = new Date(dueDate);
        const holidays = yield holiday_model_1.HolidayModel.find({
            date: { $gte: new Date(), $lte: dueDate },
        });
        if (holidays) {
            dueDate.setDate(dueDate.getDate() + holidays.length);
            req.body.customerDueDate = dueDate;
            req.body.employeeDueDate = dueDate;
        }
        let updatedWalletCustomer;
        if (walletAmount > 0) {
            const customer = yield customer_model_1.CustomerModel.findById(user);
            if (!customer || customer.walletBalance < walletAmount) {
                return res.status(200).send({
                    success: false,
                    message: "Insufficient wallet balance",
                });
            }
        }
        const defaultCutPercent = 10;
        const config = yield appConfig_model_1.AppConfigModel.findOne({ type: "EmployeeCut" });
        if (config) {
            if (config.value.isPercent) {
                req.body.employeeCut = (config.value.cut * totalAmount) / 100;
            }
            else {
                req.body.employeeCut = config.value.cut;
            }
        }
        else {
            req.body.employeeCut = (defaultCutPercent * totalAmount) / 100;
        }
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
                            date: new Date(),
                        });
                    }
                    else {
                        req.body.documents.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                            date: new Date(),
                        });
                    }
                }
            }
        }
        const managers = yield employee_model_1.EmployeeModel.find({
            employeeType: employee_model_1.EmployeeType.MANAGER,
            service: { $in: [service] },
            isActive: true,
            isDeleted: false,
        });
        if (managers) {
            if (managers.length == 1) {
                req.body.manager = managers[0]._id;
            }
            else if (managers.length > 1) {
                let ordersAssignedCount = [];
                for (let i = 0; i < managers.length; i++) {
                    const ordersCount = yield work_order_model_1.WorkOrderModel.find({
                        manager: managers[i]._id,
                        transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                    }).countDocuments();
                    ordersAssignedCount.push(ordersCount);
                }
                const minCount = Math.min(...ordersAssignedCount);
                const index = ordersAssignedCount.indexOf(minCount);
                req.body.manager = managers[index]._id;
            }
            if (req.body.manager) {
                yield employee_model_1.EmployeeModel.findByIdAndUpdate(req.body.manager, {
                    $inc: { assignedCount: 1 },
                });
            }
        }
        else {
            const admin = yield employee_model_1.EmployeeModel.findOne({
                employeeType: employee_model_1.EmployeeType.ADMIN,
            });
            if (admin) {
                req.body.manager = admin._id;
            }
        }
        if (cashAmount > 0) {
            var options = {
                amount: Math.round(cashAmount * 100),
                currency: "INR",
                receipt: `O2 Click order`,
            };
            let result = yield config_1.rzp_instance.orders.create(options);
            req.body.rzpOrderId = [result.id];
        }
        else if (walletAmount > 0 && cashAmount <= 0) {
            updatedWalletCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, {
                $inc: { walletBalance: -walletAmount },
            }, { new: true });
            if (updatedWalletCustomer) {
                req.body.transactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
            }
        }
        const newWorkOrder = yield work_order_model_1.WorkOrderModel.create(Object.assign({}, req.body));
        if (newWorkOrder) {
            let workOrder = yield work_order_model_1.WorkOrderModel.findById(newWorkOrder._id).populate("service");
            const newChatRoom = yield chatroom_model_1.ChatRoomModel.create({
                customer: user,
                manager: req.body.manager,
                workOrder: newWorkOrder._id,
            });
            if (newChatRoom) {
                workOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(newWorkOrder._id, {
                    chatRoomId: newChatRoom._id,
                }, { new: true }).populate("service");
            }
            if (updatedWalletCustomer || cashAmount > 0) {
                const transaction = yield (0, transaction_controller_1.initializeTransaction)({
                    customer: user,
                    workOrder: newWorkOrder._id,
                    razorPayId: req.body.rzpOrderId != null &&
                        req.body.rzpOrderId != undefined &&
                        req.body.rzpOrderId.length > 0
                        ? req.body.rzpOrderId[0]
                        : null,
                    service: newWorkOrder.service,
                    transactionStatus: cashAmount > 0 ? transaction_model_1.TransactionStatus.PENDING : transaction_model_1.TransactionStatus.SUCCESS,
                    transactionType: transaction_model_1.TransactionType.DEBIT,
                    transactionMedium: walletAmount > 0 && cashAmount > 0
                        ? transaction_model_1.TransactionMedium.HYBRID
                        : cashAmount > 0
                            ? transaction_model_1.TransactionMedium.CASH
                            : transaction_model_1.TransactionMedium.WALLET,
                    transactionFor: transaction_model_1.TransactionFor.WORKORDER,
                    cashAmount: Number(cashAmount),
                    walletAmount: Number(walletAmount),
                    totalAmount: Number(totalAmount),
                });
            }
            if (workOrder) {
                if (cashAmount <= 0 && workOrder.isUrgent) {
                    const titleAndBody = {
                        title: "New Express Work order",
                        body: `Tap to view`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                            featureId: workOrder._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: workOrder._id }, titleAndBody), { remarks: "", thumbnail: "", manager: workOrder.manager, avatar: "", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
                return res.status(200).send({
                    message: "Service request sent successfully",
                    success: true,
                    result: workOrder,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to place service request order",
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to place service request order",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to place service request order",
            error: error,
        });
    }
});
exports.createWorkOrder = createWorkOrder;
const fetchWorkOrdersByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type, skip, limit } = req.query;
        const { user } = req.body;
        const transactionFilters = [
            { transactionStatus: work_order_model_1.TransactionStatus.SUCCESS },
            { transactionStatus: work_order_model_1.TransactionStatus.REFUNDINITIATED },
            { transactionStatus: work_order_model_1.TransactionStatus.REFUNDPROCESSING },
            { transactionStatus: work_order_model_1.TransactionStatus.REFUNDCOMPLETED },
        ];
        let workOrders;
        let filters = { customer: user };
        if (type == "") {
            filters.$or = transactionFilters;
        }
        else if (type == "Pending") {
            filters.$and = [
                { $or: transactionFilters },
                {
                    $or: [
                        { customerServiceStatus: work_order_model_1.ServiceStatus.PENDING },
                        { customerServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED },
                        { customerServiceStatus: work_order_model_1.ServiceStatus.STUCK },
                        { customerServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS },
                    ],
                },
            ];
        }
        else {
            filters.customerServiceStatus = type;
            filters.$or = transactionFilters;
        }
        workOrders = yield work_order_model_1.WorkOrderModel.find(filters)
            .skip(parseInt(skip))
            .limit(parseInt(limit))
            .sort({ createdAt: -1 })
            .populate("service");
        if (workOrders) {
            return res.status(200).send({
                message: "Service requests fetched successfully",
                success: true,
                result: workOrders,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch service requests",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch service requests",
            error: error,
        });
    }
});
exports.fetchWorkOrdersByUserId = fetchWorkOrdersByUserId;
const fetchChatRoomById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { chatRoomId } = req.body;
        const chatRoom = yield chatroom_model_1.ChatRoomModel.findById(chatRoomId);
        if (chatRoom) {
            return res.status(200).send({
                message: "Chat room fecthed successfully",
                success: true,
                result: chatRoom,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch chat room",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch chat room",
            error: error,
        });
    }
});
exports.fetchChatRoomById = fetchChatRoomById;
const updateWorkOrderTransactionStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId, status, convertToExpressTransactionStatus } = req.body;
        let updatedWorkOrder;
        if (convertToExpressTransactionStatus != "") {
            updatedWorkOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, {
                convertToExpressTransactionStatus: convertToExpressTransactionStatus,
            });
        }
        else {
            updatedWorkOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, {
                transactionStatus: status,
            });
        }
        if (updatedWorkOrder) {
            return res.status(200).send({
                message: "Transaction status updated successfully",
                success: true,
                result: updatedWorkOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update transaction status",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update transaction status",
            error: error,
        });
    }
});
exports.updateWorkOrderTransactionStatus = updateWorkOrderTransactionStatus;
function autoRefund(amount, paymentId) {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            let URL = `https://${process.env.RAZOR_PAY_KEY_ID}:${process.env.RAZOR_PAY_KEY_SECRET}@api.razorpay.com/v1/payments/${paymentId}/refund`;
            (0, axios_1.default)({
                method: "post",
                url: URL,
                data: {
                    amount: amount * 100,
                    speed: "normal",
                },
            })
                .then(function (response) {
                res(true);
            })
                .catch(function (error) {
                res(false);
            });
        }));
    });
}
const fetchSingleWorkOrderById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderId } = req.body;
        const workOrder = yield work_order_model_1.WorkOrderModel.findById(orderId)
            .populate("service")
            .populate("customer", {
            _id: 1,
            fullName: 1,
            avatar: 1,
            phone: 1,
        });
        if (workOrder) {
            return res.status(200).send({
                message: "Work order fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch work order",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch work order",
        });
    }
});
exports.fetchSingleWorkOrderById = fetchSingleWorkOrderById;
const updateWorkOrderStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { workOrderId, status, roleToUpdate } = req.body;
        let updatedServiceRequest;
        if (status == work_order_model_1.ServiceStatus.CANCELLED) {
            const order = yield work_order_model_1.WorkOrderModel.findById(workOrderId);
            if (order &&
                (order.customerServiceStatus == work_order_model_1.ServiceStatus.COMPLETED ||
                    order.customerServiceStatus == work_order_model_1.ServiceStatus.CANCELLED)) {
                return res.status(200).send({
                    success: false,
                    completed: true,
                    message: order.customerServiceStatus == work_order_model_1.ServiceStatus.COMPLETED
                        ? "Order is completed, cannot cancel now"
                        : order.customerServiceStatus == work_order_model_1.ServiceStatus.CANCELLED
                            ? "Order is already cancelled"
                            : "Failed to update order",
                });
            }
            const cancelledDate = new Date();
            let toUpdateData = {
                customerServiceStatus: status,
                employeeServiceStatus: status,
                cancelledOn: cancelledDate,
            };
            const existingServiceRequest = yield work_order_model_1.WorkOrderModel.findById(workOrderId)
                .populate({ path: "transactionId", model: transaction_model_1.TransactionModel })
                .populate("service");
            if (!existingServiceRequest) {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update service status",
                });
            }
            const chargesConfig = yield appConfig_model_1.AppConfigModel.findOne({
                type: "CancellationCharges",
            });
            if (!chargesConfig) {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update service status",
                });
            }
            let charges = existingServiceRequest.isUrgent
                ? chargesConfig.value["expressCancellationCharges"]
                : chargesConfig.value["normalCancellationCharges"];
            const timeDiffInHours = (cancelledDate.getTime() - existingServiceRequest.createdAt.getTime()) /
                1000 /
                60 /
                60;
            let applicableCharge;
            for (let i = 0; i < charges.length; i++) {
                const ch = charges.filter((c) => c["position"] === i + 1)[0];
                const nextChargeNotAvailable = charges.filter((c) => c["position"] === i + 2).length == 0;
                if ((timeDiffInHours > ch["startHour"] &&
                    timeDiffInHours <= ch["endHour"]) ||
                    (nextChargeNotAvailable && !applicableCharge)) {
                    applicableCharge = charges[i];
                }
            }
            if (applicableCharge["refundPercent"] > 0) {
                if (applicableCharge["refundPercent"] == 100) {
                    applicableCharge["refundPercent"] = 97;
                }
                const refundData = {};
                refundData["refundCash"] =
                    (applicableCharge["refundPercent"] / 100) *
                        (existingServiceRequest.cashAmount + ((_a = existingServiceRequest.conversionCashAmount) !== null && _a !== void 0 ? _a : 0));
                refundData["refundWallet"] =
                    (applicableCharge["refundPercent"] / 100) *
                        (existingServiceRequest.walletAmount + ((_b = existingServiceRequest.conversionWalletAmount) !== null && _b !== void 0 ? _b : 0));
                refundData["refundPercent"] = applicableCharge["refundPercent"];
                toUpdateData.refundData = refundData;
                if (refundData["refundCash"] == 0 && refundData["refundWallet"] > 0) {
                    const updatedWalletUser = yield customer_model_1.CustomerModel.findByIdAndUpdate(existingServiceRequest.customer, {
                        $inc: { walletBalance: refundData["refundWallet"] },
                    });
                    if (updatedWalletUser) {
                        yield (0, transaction_controller_1.initializeTransaction)({
                            customer: existingServiceRequest.customer,
                            workOrder: existingServiceRequest._id,
                            service: existingServiceRequest.service,
                            transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
                            transactionType: transaction_model_1.TransactionType.CREDIT,
                            transactionMedium: transaction_model_1.TransactionMedium.WALLET,
                            transactionFor: transaction_model_1.TransactionFor.REFUND,
                            cashAmount: refundData["refundCash"],
                            walletAmount: refundData["refundWallet"],
                            totalAmount: refundData["refundCash"] + refundData["refundWallet"],
                            paidSuccesOn: new Date(),
                        });
                        toUpdateData.refundedOn = new Date();
                        toUpdateData.transactionStatus = work_order_model_1.TransactionStatus.REFUNDCOMPLETED;
                    }
                }
                else if (refundData["refundCash"] > 0) {
                    const transaction = existingServiceRequest.transactionId;
                    const response = yield autoRefund(refundData["refundCash"], transaction["rzpPaymentId"]);
                    if (!response) {
                        return res.status(200).send({
                            success: false,
                            message: "Failed to cancel service request. Please try again later.",
                        });
                    }
                    toUpdateData.transactionStatus = work_order_model_1.TransactionStatus.REFUNDINITIATED;
                }
            }
            updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, toUpdateData, { new: true }).populate("service");
            if (updatedServiceRequest && updatedServiceRequest.employee) {
                let receivers = {};
                let fcmTokens = [];
                const service = updatedServiceRequest.service;
                const customer = yield customer_model_1.CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
                const employee = yield employee_model_1.EmployeeModel.findById(updatedServiceRequest.employee, { fcmTokens: 1 });
                if (updatedServiceRequest.employee || updatedServiceRequest.manager) {
                    if (updatedServiceRequest.manager) {
                        receivers.manager = updatedServiceRequest.manager;
                    }
                    if (updatedServiceRequest.employee) {
                        receivers.employee = updatedServiceRequest.employee;
                    }
                    if (employee)
                        fcmTokens = employee.fcmTokens;
                    const titleAndBody = {
                        title: `${service.name} service cancelled`,
                        body: `${customer ? customer.fullName : "Customer"} has cancelled the service order`,
                    };
                    let notificationDetails = Object.assign(Object.assign(Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: updatedServiceRequest._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "" }), receivers), { thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    if (fcmTokens.length > 0)
                        (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
            if (updatedServiceRequest && updatedServiceRequest.customer) {
                let receivers = {};
                const service = updatedServiceRequest.service;
                const customer = yield customer_model_1.CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
                if (updatedServiceRequest.manager) {
                    if (updatedServiceRequest.manager) {
                        receivers.manager = updatedServiceRequest.manager;
                    }
                    const titleAndBody = {
                        title: `${service.name} service cancelled`,
                        body: `${customer ? customer.fullName : "Customer"} has cancelled the service order`,
                    };
                    let notificationDetails = Object.assign(Object.assign(Object.assign(Object.assign({ notification: titleAndBody, data: {
                            featureId: updatedServiceRequest._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "" }), receivers), { thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
                else {
                    const titleAndBody = {
                        title: `${service.name} service cancelled`,
                        body: `${customer ? customer.fullName : "Customer"} has cancelled the service order`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                            featureId: updatedServiceRequest._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "", thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
        }
        else if (status == work_order_model_1.ServiceStatus.COMPLETED) {
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE)
                updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status, completedOn: new Date() }, { new: true }).populate("service");
        }
        else {
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE) {
                if (status == work_order_model_1.ServiceStatus.STUCK) {
                    updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, {
                        employeeServiceStatus: status,
                        stuckReason: req.body.stuckReason,
                    }, { new: true }).populate("service");
                }
                else {
                    updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status }, { new: true }).populate("service");
                }
            }
        }
        if (updatedServiceRequest) {
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE && updatedServiceRequest.manager) {
                const titleAndBody = {
                    title: `Status changed to ${status} by employee`,
                    body: `Click to check now`,
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                        featureId: updatedServiceRequest._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "", manager: updatedServiceRequest.manager, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE &&
                updatedServiceRequest.manager == null) {
                const titleAndBody = {
                    title: `Status changed to ${status} by employee`,
                    body: `Click to check now`,
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, data: {
                        featureId: updatedServiceRequest._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "", manager: updatedServiceRequest.manager, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
            return res.status(200).send({
                message: "Service status updated successfully",
                success: true,
                result: updatedServiceRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service status",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update service status",
            error: error,
        });
    }
});
exports.updateWorkOrderStatus = updateWorkOrderStatus;
const fetchWorkOrdersForEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type } = req.body;
        let serviceRequests;
        if (type == "Assigned") {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED,
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        else if (type == "Inprogress") {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                employeeServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS,
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        else if (type == "Overdue") {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                employeeServiceStatus: work_order_model_1.ServiceStatus.STUCK,
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        else if (type == "Completed") {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                employeeServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        else if (type == "Urgent") {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                employeeServiceStatus: { $ne: work_order_model_1.ServiceStatus.COMPLETED },
                isUrgent: true,
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        else {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user,
                transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                $or: [
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED },
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS },
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.STUCK },
                ],
            })
                .sort({ createdAt: -1 })
                .populate("service")
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        if (serviceRequests) {
            return res.status(200).send({
                message: "Service requests fetched successfully",
                success: true,
                result: serviceRequests,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch service requests",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch service requests",
            error: error,
        });
    }
});
exports.fetchWorkOrdersForEmployee = fetchWorkOrdersForEmployee;
const submitFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId, rating, feedback } = req.body;
        const updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { feedback: { rating: rating, feedback: feedback } }, { new: true }).populate("service");
        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Feedback submitted successfully",
                success: true,
                result: updatedServiceRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to submit feedback",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to submit feedback",
            error: error,
        });
    }
});
exports.submitFeedback = submitFeedback;
const checkEligibiltyForInstantCashbackDiscount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, totalAmount } = req.body;
        const today = new Date();
        let startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        let endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
        const previousOrders = yield work_order_model_1.WorkOrderModel.find({
            customer: user,
            createdAt: { $gt: startDate, $lt: endDate },
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
        }).sort({ createdAt: -1 });
        if (previousOrders) {
            let discountedAmount = 0;
            const cashbackConfig = yield appConfig_model_1.AppConfigModel.findOne({ type: "Cashback" });
            if (cashbackConfig &&
                previousOrders.length >= cashbackConfig.value["orderCount"]) {
                const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
                discountedAmount = isPercent
                    ? (cashbackConfig.value["amountPerOrder"]["value"] * totalAmount) /
                        100
                    : cashbackConfig.value["amountPerOrder"]["value"];
            }
            return res.status(200).send({
                message: "Checked successfully",
                success: true,
                isEligible: cashbackConfig &&
                    previousOrders.length >= cashbackConfig.value["orderCount"],
                discountedAmount: discountedAmount,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                isEligible: false,
                message: "Failed to check eligibility",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            isEligible: false,
            message: "Failed to check eligibility",
            error: error,
        });
    }
});
exports.checkEligibiltyForInstantCashbackDiscount = checkEligibiltyForInstantCashbackDiscount;
const getCancellationEligibility = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderId } = req.query;
        const cancelledDate = new Date();
        const existingServiceRequest = yield work_order_model_1.WorkOrderModel.findById(orderId);
        if (!existingServiceRequest) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility",
            });
        }
        const chargesConfig = yield appConfig_model_1.AppConfigModel.findOne({
            type: "CancellationCharges",
        });
        if (!chargesConfig) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility",
            });
        }
        let charges = existingServiceRequest.isUrgent
            ? chargesConfig.value["expressCancellationCharges"]
            : chargesConfig.value["normalCancellationCharges"];
        const timeDiffInHours = (cancelledDate.getTime() - existingServiceRequest.createdAt.getTime()) /
            1000 /
            60 /
            60;
        let applicableCharge;
        for (let i = 0; i < charges.length; i++) {
            const ch = charges.filter((c) => c["position"] === i + 1)[0];
            const nextChargeNotAvailable = charges.filter((c) => c["position"] === i + 2).length == 0;
            if ((timeDiffInHours > ch["startHour"] &&
                timeDiffInHours <= ch["endHour"]) ||
                (nextChargeNotAvailable && !applicableCharge)) {
                applicableCharge = charges[i];
            }
        }
        if (!applicableCharge) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility",
            });
        }
        return res.status(200).send({
            success: true,
            charges: chargesConfig,
            result: applicableCharge,
            message: "Refund eligibility checked successfully",
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            isEligible: false,
            message: "Failed to check eligibility",
            error: error,
        });
    }
});
exports.getCancellationEligibility = getCancellationEligibility;
const convertToExpress = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { customerId, workOrderId, walletAmount, cashAmount } = req.body;
        let transactionStatus = work_order_model_1.TransactionStatus.PENDING;
        let rzpOrderId;
        let updatedWalletCustomer;
        const order = yield work_order_model_1.WorkOrderModel.findById(workOrderId);
        if (order && order.customerServiceStatus == work_order_model_1.ServiceStatus.COMPLETED) {
            return res.status(200).send({
                success: false,
                completed: true,
                message: "Order is already completed",
            });
        }
        if (walletAmount > 0) {
            const customer = yield customer_model_1.CustomerModel.findById(customerId);
            if (!customer || customer.walletBalance < walletAmount) {
                return res.status(200).send({
                    success: false,
                    message: "Insufficient wallet balance",
                });
            }
        }
        if (cashAmount > 0) {
            var options = {
                amount: Math.round(cashAmount * 100),
                currency: "INR",
                receipt: `O2 Click order`,
            };
            let result = yield config_1.rzp_instance.orders.create(options);
            rzpOrderId = result.id;
        }
        else if (walletAmount > 0 && cashAmount <= 0) {
            updatedWalletCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(customerId, {
                $inc: { walletBalance: -walletAmount },
            }, { new: true });
            if (updatedWalletCustomer) {
                transactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
            }
        }
        let updateDateQuery = {};
        if (transactionStatus == work_order_model_1.TransactionStatus.SUCCESS) {
            let newDueDate = new Date();
            newDueDate = new Date(newDueDate.setDate(newDueDate.getDate() + 1));
            updateDateQuery = {
                customerDueDate: newDueDate,
                employeeDueDate: newDueDate,
            };
        }
        const workOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, Object.assign(Object.assign({ conversionTotalAmount: walletAmount + cashAmount, conversionWalletAmount: walletAmount, conversionCashAmount: cashAmount, convertToExpressTransactionStatus: transactionStatus, $push: { rzpOrderId: rzpOrderId } }, updateDateQuery), { isUrgent: transactionStatus == work_order_model_1.TransactionStatus.SUCCESS }));
        if (!workOrder) {
            return res.status(200).send({
                success: false,
                message: "Failed to convert to express",
            });
        }
        if (updatedWalletCustomer || cashAmount > 0) {
            const transaction = yield (0, transaction_controller_1.initializeTransaction)({
                customer: customerId,
                workOrder: workOrder._id,
                razorPayId: rzpOrderId,
                service: workOrder.service,
                transactionStatus: cashAmount > 0 ? transaction_model_1.TransactionStatus.PENDING : transaction_model_1.TransactionStatus.SUCCESS,
                transactionType: transaction_model_1.TransactionType.DEBIT,
                transactionMedium: walletAmount > 0 && cashAmount > 0
                    ? transaction_model_1.TransactionMedium.HYBRID
                    : cashAmount > 0
                        ? transaction_model_1.TransactionMedium.CASH
                        : transaction_model_1.TransactionMedium.WALLET,
                transactionFor: transaction_model_1.TransactionFor.WORKORDER,
                cashAmount: cashAmount,
                walletAmount: walletAmount,
                totalAmount: walletAmount + cashAmount,
            });
            if (transaction && transactionStatus == work_order_model_1.TransactionStatus.SUCCESS) {
                let fcmTokens = [];
                let receivers = {};
                let employee;
                if (workOrder.manager) {
                    receivers.manager = workOrder.manager;
                }
                if (workOrder.employee) {
                    receivers.employee = workOrder.employee;
                    employee = yield employee_model_1.EmployeeModel.findById(workOrder.employee);
                    if (employee) {
                        fcmTokens = employee.fcmTokens;
                    }
                }
                const titleAndBody = {
                    title: `Service request converted to express`,
                    body: `Tap to view`,
                };
                let notificationDetails = Object.assign(Object.assign(Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                        featureId: workOrder._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: workOrder._id, notificationData: {} }, titleAndBody), { remarks: "" }), receivers), { thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                if (employee || workOrder.manager) {
                    if (employee && fcmTokens.length > 0) {
                        (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    }
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
        }
        return res.status(200).send({
            success: true,
            result: workOrder,
            rzpOrderId: rzpOrderId,
            message: "Service conversion requested successfully",
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to convert to express",
            error: error,
        });
    }
});
exports.convertToExpress = convertToExpress;
