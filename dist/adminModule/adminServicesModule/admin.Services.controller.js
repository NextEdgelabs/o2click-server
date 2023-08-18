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
exports.rejectWorkOrder = exports.setServiceStatus = exports.updateServices = exports.AddServices = exports.fetchServiceWithId = exports.fetchAllServices = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const service_model_1 = require("../../appModule/serviceModule/service.model");
const transaction_controller_1 = require("./../../appModule/transactionModule/transaction.controller");
const work_order_model_1 = require("./../../appModule/serviceModule/work.order.model");
const transaction_model_1 = require("./../../appModule/transactionModule/transaction.model");
const customer_model_1 = require("./../../appModule/customerModule/customer.model");
const work_order_controller_1 = require("./../../appModule/serviceModule/work.order.controller");
const employee_model_1 = require("./../..//appModule/employeeModule/employee.model");
const notification_1 = require("./../..//appModule/notificationModule/notification");
const notification_controller_1 = require("./../..//appModule/notificationModule/notification.controller");
const fetchAllServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { searchString } = req.body;
        if (searchString == "") {
            var services = yield service_model_1.ServiceModel.find().sort({ createdAt: 1 });
        }
        else {
            var services = yield service_model_1.ServiceModel.find({
                name: { $regex: searchString, $options: "i" },
            });
        }
        if (services) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: services,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch services",
            });
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            message: "Failed to fetch services",
            error: error,
        });
    }
});
exports.fetchAllServices = fetchAllServices;
const fetchServiceWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const service = yield service_model_1.ServiceModel.findById(id);
        if (service) {
            return res.status(200).send({
                message: "",
                success: true,
                result: service,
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
exports.fetchServiceWithId = fetchServiceWithId;
const AddServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { express, normal, description, name } = req.body;
        req.body.documents = [];
        let imageUrl;
        req.body.audioNotes = [];
        const price = { normal: parseInt(normal), express: parseInt(express) };
        const service = yield service_model_1.ServiceModel.findOne({ name: name });
        if (service) {
            return res.status(200).send({
                message: "Service already exist",
                success: false,
                result: service,
            });
        }
        else {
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
                imageUrl = req.body.documents[0].fileUrl;
            }
            else {
                imageUrl = "";
            }
            const newService = yield service_model_1.ServiceModel.create(Object.assign(Object.assign({}, req.body), { price: price, imageUrl: imageUrl }));
            if (newService) {
                return res.status(200).send({
                    message: "Service created successfully",
                    success: true,
                    result: newService,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to create the service",
                });
            }
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            message: "Failed to create the service",
            error: error,
        });
    }
});
exports.AddServices = AddServices;
const updateServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, description, express, normal, id } = req.body;
        req.body.documents = [];
        let imageUrl;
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
                    req.body.documents.push({
                        name: req.files[key].name,
                        fileUrl: S3Response.Location,
                    });
                }
            }
            imageUrl = req.body.documents[0].fileUrl;
        }
        else {
            if (req.body.fileContent != null) {
                imageUrl = req.body.fileContent;
            }
            else {
                imageUrl = "";
            }
        }
        const price = {
            normal: parseInt(normal),
            express: parseInt(express),
        };
        const updatedService = yield service_model_1.ServiceModel.findByIdAndUpdate(id, Object.assign(Object.assign({}, req.body), { price: price, imageUrl: imageUrl }), { new: true });
        if (updatedService) {
            return res.status(200).send({
                message: "Service Updated successfully",
                success: true,
                result: updatedService,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service",
            });
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            message: "Failed to update the service",
            error: error,
        });
    }
});
exports.updateServices = updateServices;
const setServiceStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, status, isDeletedCompletely } = req.body;
        const updatedService = yield service_model_1.ServiceModel.findByIdAndUpdate(id, { isDeleted: status, isDeletedCompletely: isDeletedCompletely }, { new: true });
        if (updatedService) {
            return res.status(200).send({
                message: "Service Updated successfully",
                success: true,
                result: updatedService,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to update service",
            error: err,
        });
    }
});
exports.setServiceStatus = setServiceStatus;
const rejectWorkOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId, withdrawal, accessUserRole } = req.body;
        let updatedServiceRequest;
        const existingServiceRequest = yield work_order_model_1.WorkOrderModel.findById(workOrderId);
        if (!existingServiceRequest) {
            return res.status(200).send({
                success: false,
                message: "Failed to reject & refund order",
            });
        }
        let toUpdateData = {
            customerServiceStatus: work_order_model_1.ServiceStatus.REJECTED,
            employeeServiceStatus: work_order_model_1.ServiceStatus.REJECTED,
            cancelledOn: new Date(),
        };
        const refundData = {};
        refundData["refundPercent"] = parseInt(withdrawal);
        refundData["refundCash"] =
            (refundData["refundPercent"] / 100) *
                (existingServiceRequest.cashAmount);
        refundData["refundWallet"] =
            (refundData["refundPercent"] / 100) *
                (existingServiceRequest.walletAmount);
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
                    transactionMedium: work_order_model_1.TransactionMedium.WALLET,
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
            const response = yield (0, work_order_controller_1.autoRefund)(refundData["refundCash"], transaction["rzpPaymentId"]);
            if (!response) {
                return res.status(200).send({
                    success: false,
                    message: "Failed to reject service request. Please try again later.",
                });
            }
            toUpdateData.transactionStatus = work_order_model_1.TransactionStatus.REFUNDINITIATED;
        }
        updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, toUpdateData, { new: true }).populate("service");
        if (updatedServiceRequest) {
            if (updatedServiceRequest.employee) {
                let receivers = {};
                let fcmTokens = [];
                const service = updatedServiceRequest.service;
                const customer = yield customer_model_1.CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
                const employee = yield employee_model_1.EmployeeModel.findById(updatedServiceRequest.employee, { fcmTokens: 1 });
                if (updatedServiceRequest.employee || updatedServiceRequest.manager) {
                    if (updatedServiceRequest.manager && accessUserRole == employee_model_1.EmployeeType.ADMIN) {
                        receivers.manager = updatedServiceRequest.manager;
                    }
                    if (updatedServiceRequest.employee) {
                        receivers.employee = updatedServiceRequest.employee;
                    }
                    if (employee)
                        fcmTokens = employee.fcmTokens;
                    const titleAndBody = {
                        title: `${service.name} service rejected`,
                        body: `O2 Click has rejected the service order`,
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
            if (updatedServiceRequest.customer) {
                const customer = yield customer_model_1.CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
                if (customer) {
                    const fcmTokens = customer.fcmTokens;
                    const titleAndBody = {
                        title: `O2 Click has rejected your service request`,
                        body: `Tap to view`,
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: updatedServiceRequest._id,
                            type: notification_1.NotificationType.ORDER,
                        }, featureId: updatedServiceRequest._id, notificationData: {} }, titleAndBody), { remarks: "", customer: updatedServiceRequest.customer, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                    if (fcmTokens.length > 0)
                        (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
            return res.status(200).send({
                success: true,
                message: "Service rejected successfully",
                result: updatedServiceRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to reject service request. Please try again later.",
            });
        }
    }
    catch (e) {
        return res.status(200).send({
            success: false,
            message: "Failed to reject service request. Please try again later.",
        });
    }
});
exports.rejectWorkOrder = rejectWorkOrder;
