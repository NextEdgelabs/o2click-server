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
exports.updateWorkOrderStatus = exports.fetchPastServices = exports.fetchSiteStats = exports.updateEmployeeDueDate = exports.setCompletedResponse = exports.setFinalServiceStatus = exports.fetchWorkOrders = exports.fetchExpressServiceCount = exports.fetchworkOrderWithId = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const notification_1 = require("./../../appModule/notificationModule/notification");
const notification_controller_1 = require("./../../appModule/notificationModule/notification.controller");
const employee_model_1 = require("./../../appModule/employeeModule/employee.model");
const service_model_1 = require("./../../appModule/serviceModule/service.model");
const transaction_model_1 = require("./../../appModule/transactionModule/transaction.model");
const fetchworkOrderWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId } = req.params;
        const workOrder = yield work_order_model_1.WorkOrderModel.findOne({ _id: workOrderId })
            .populate("service")
            .populate("customer")
            .populate("employee");
        if (workOrder) {
            return res.status(200).send({
                message: "workorder fetched with id successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch workorder",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch workorder requests",
            error: err,
        });
    }
});
exports.fetchworkOrderWithId = fetchworkOrderWithId;
const fetchExpressServiceCount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const expressServiceCount = yield work_order_model_1.WorkOrderModel.findOne({
            isUrgent: true,
        }).countDocuments();
        if (expressServiceCount) {
            return res.status(200).send({
                message: "expressServiceCount fetched successfully",
                success: true,
                result: expressServiceCount,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch expressServiceCount",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch workorder requests",
            error: err,
        });
    }
});
exports.fetchExpressServiceCount = fetchExpressServiceCount;
const fetchWorkOrders = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (status == "Overdue") {
            let currentDate = new Date(new Date().setHours(0, 0, 0));
            if (accessUserRole == "Admin") {
                workOrder = yield work_order_model_1.WorkOrderModel.find({
                    employeeDueDate: { $lt: currentDate },
                    customerServiceStatus: { $ne: work_order_model_1.ServiceStatus.COMPLETED },
                })
                    .populate("customer")
                    .sort({ isUrgent: 1 });
            }
            else {
                workOrder = yield work_order_model_1.WorkOrderModel.find({
                    employeeDueDate: { $lt: currentDate },
                    manager: user,
                    customerServiceStatus: { $ne: work_order_model_1.ServiceStatus.COMPLETED },
                })
                    .populate("customer")
                    .sort({ isUrgent: 1 });
            }
        }
        else {
            let condition = { employeeServiceStatus: status };
            if (status == work_order_model_1.ServiceStatus.PENDING) {
                condition.transactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
            }
            if (accessUserRole != "Admin") {
                condition.manager = user;
            }
            workOrder = yield work_order_model_1.WorkOrderModel.find(condition)
                .populate("customer")
                .sort({ isUrgent: 1 });
        }
        if (workOrder) {
            return res.status(200).send({
                message: " workorders fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch  workorders",
            });
        }
    }
    catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch workorder requests",
            error: err,
        });
    }
});
exports.fetchWorkOrders = fetchWorkOrders;
const setFinalServiceStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status, service_Id } = req.body;
        const workOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(service_Id, { employeeServiceStatus: status, customerServiceStatus: status }, { new: true }).populate("customer");
        if (workOrder) {
            if (status == work_order_model_1.ServiceStatus.STUCK || status == work_order_model_1.ServiceStatus.INPROGRESS) {
                const employee = yield employee_model_1.EmployeeModel.findById(workOrder.employee);
                const customer = workOrder.customer;
                if (employee) {
                    const fcmTokens = employee.fcmTokens;
                    const titleAndBody = {
                        title: "Work order updated",
                        body: `Status changed to ${status}`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: workOrder._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: workOrder._id, notificationData: {} }, titleAndBody), { remarks: "", employee: employee._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
                if (customer && status == work_order_model_1.ServiceStatus.INPROGRESS) {
                    const fcmTokens = customer.fcmTokens;
                    const titleAndBody = {
                        title: "Service status update",
                        body: "Your request is now in progress!",
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: workOrder._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: workOrder._id, notificationData: {} }, titleAndBody), { remarks: "", customer: customer._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
            return res.status(200).send({
                message: "Status updated successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update status",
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
exports.setFinalServiceStatus = setFinalServiceStatus;
const setCompletedResponse = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { text, workOrderId } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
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
                        });
                    }
                    else {
                        req.body.documents.push({
                            name: req.files[key].name,
                            fileUrl: S3Response.Location,
                        });
                    }
                }
            }
        }
        let finalResponse = {
            text: text,
            documents: req.body.documents,
            audioNotes: req.body.audioNotes,
        };
        const order = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, {
            finalResponse: finalResponse,
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
            employeeServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
            completedOn: new Date(),
        }, { new: true }).populate("customer");
        if (order) {
            const customer = order.customer;
            let updateEmployeeWalletQuery = {};
            if (!order.employeeCutSettled) {
                updateEmployeeWalletQuery = {
                    $inc: {
                        walletBalance: order.employeeCut,
                        totalEarnedMoney: order.employeeCut,
                    },
                };
            }
            const employee = yield employee_model_1.EmployeeModel.findByIdAndUpdate(order.employee, updateEmployeeWalletQuery, { new: true });
            if (employee && !order.employeeCutSettled) {
                yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, {
                    employeeCutSettled: true,
                });
                const empCutTransaction = yield transaction_model_1.TransactionModel.create({
                    employee: employee._id,
                    totalAmount: order.employeeCut,
                    walletAmount: order.employeeCut,
                    transactionType: transaction_model_1.TransactionType.CREDIT,
                    transactionStatus: transaction_model_1.TransactionStatus.SUCCESS,
                    transactionMedium: transaction_model_1.TransactionMedium.WALLET,
                    transactionFor: transaction_model_1.TransactionFor.WORKORDER,
                    paidSuccesOn: new Date(),
                    service: order.service,
                    workOrder: order._id,
                });
            }
            if (order.manager != null && order.manager != undefined) {
                yield employee_model_1.EmployeeModel.findByIdAndUpdate(order.manager, {
                    $inc: { assignedCount: -1, completedCount: 1 },
                });
            }
            const service = yield service_model_1.ServiceModel.findById(order.service);
            if (employee && service && !order.employeeCutSettled) {
                const titleAndBody = {
                    title: `${service.name} completed successfully`,
                    body: `You received Rs ${order.employeeCut} in your O2 Click wallet`,
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: employee.fcmTokens, data: {
                        featureId: order._id,
                        type: notification_1.NotificationType.TRANSACTION,
                    }, featureId: order._id, notificationData: {} }, titleAndBody), { remarks: "", employee: employee._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.TRANSACTION });
                (0, notification_controller_1.sendPushNotification)(notificationDetails);
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
            const titleAndBody = {
                title: "Your service is complete",
                body: "Tap to view details",
            };
            let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: customer.fcmTokens, data: {
                    featureId: order._id,
                    type: notification_1.NotificationType.ORDER,
                }, featureId: order._id, notificationData: {} }, titleAndBody), { remarks: "", customer: customer._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
            (0, notification_controller_1.sendPushNotification)(notificationDetails);
            (0, notification_controller_1.createNotification)(notificationDetails);
            return res.status(200).send({
                message: "Final response submitted successfully",
                success: true,
                result: order,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to submit final response",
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
exports.setCompletedResponse = setCompletedResponse;
const updateEmployeeDueDate = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, dueDate } = req.body;
        const updatedDueDate = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(id, { employeeDueDate: dueDate }, { new: true });
        if (updatedDueDate) {
            return res.status(200).send({
                message: "Due Date Updated successfully",
                success: true,
                result: updatedDueDate,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update due date",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to update due date",
            error: err,
        });
    }
});
exports.updateEmployeeDueDate = updateEmployeeDueDate;
const fetchSiteStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var start = new Date();
        start.setHours(0, 0, 0, 0);
        var end = new Date();
        end.setHours(23, 59, 59, 999);
        let assigned = yield work_order_model_1.WorkOrderModel.find({
            employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED,
            updatedAt: { $gte: start, $lt: end },
        })
            .populate("customer")
            .countDocuments();
        let completed = yield work_order_model_1.WorkOrderModel.find({
            completedOn: { $gte: start, $lt: end },
        })
            .populate("customer")
            .countDocuments();
        let inprogress = yield work_order_model_1.WorkOrderModel.find({
            employeeServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS,
            updatedAt: { $gte: start, $lt: end },
        }).countDocuments();
        let overdue = yield work_order_model_1.WorkOrderModel.find({
            customerDueDate: { $gt: new Date() },
        }).countDocuments();
        return res.status(200).send({
            message: " Site Stats fetched successfully",
            success: true,
            result: {
                assigned: assigned,
                completed: completed,
                inprogress: inprogress,
                overdue: overdue,
            },
        });
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch site stats",
            error: err,
        });
    }
});
exports.fetchSiteStats = fetchSiteStats;
const fetchPastServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const pastService = yield work_order_model_1.WorkOrderModel.find({ customer: id })
            .populate("service")
            .populate("employee")
            .populate("customer");
        if (pastService) {
            return res.status(200).send({
                message: "Past Service fetched successfully",
                success: true,
                result: pastService,
            });
        }
        else {
            return res.status(200).send({
                success: false,
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            error: err,
        });
    }
});
exports.fetchPastServices = fetchPastServices;
function updateWorkOrderStatus() {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            try {
                let currentDate = new Date(new Date().setHours(0, 0, 0));
                let orders = yield work_order_model_1.WorkOrderModel.find({
                    employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED,
                });
                if (orders != null && orders != undefined) {
                    for (let i = 0; i < orders.length; i++) {
                        let order = orders[i];
                        if (order.employeeDueDate < currentDate) {
                            yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(order._id, {
                                isOverDue: true,
                            });
                        }
                        console.log(order.isOverDue);
                    }
                }
            }
            catch (error) {
                res(null);
            }
        }));
    });
}
exports.updateWorkOrderStatus = updateWorkOrderStatus;
