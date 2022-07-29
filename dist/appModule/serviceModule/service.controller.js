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
exports.fetchServiceRequestsForEmployee = exports.updateServiceRequestStatus = exports.updateServiceRequestTransactionStatus = exports.fetchServiceRequestsByUserId = exports.createServiceRequest = exports.fetchAllServices = exports.createService = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const service_model_1 = require("./service.model");
const serviceRequest_model_1 = require("./serviceRequest.model");
const config_1 = require("../../config");
const transaction_controller_1 = require("../transactionModule/transaction.controller");
const transaction_model_1 = require("../transactionModule/transaction.model");
const chatroom_model_1 = require("../chatModule/chatroom.model");
const User_1 = require("../user/User");
const createService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const newService = yield service_model_1.ServiceModel.create(Object.assign({}, req.body));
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
                message: "Failed to create the service"
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to create the service",
            error: error,
        });
    }
});
exports.createService = createService;
const fetchAllServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const services = yield service_model_1.ServiceModel.find().sort({ createdAt: 1 });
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
                message: "Failed to fetch services"
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch services",
            error: error,
        });
    }
});
exports.fetchAllServices = fetchAllServices;
const createServiceRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { dueDate, user } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        req.body.customer = user;
        req.body.customerDueDate = dueDate;
        req.body.employeeDueDate = dueDate;
        if (req.files != null) {
            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(fileName, fileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    req.body.documents.push({
                        "name": req.files[key].name,
                        "fileUrl": S3Response.Location
                    });
                }
            }
        }
        var options = {
            amount: Math.round(req.body.amount * 100),
            currency: "INR",
            receipt: `O2 Click order`,
        };
        let result = yield config_1.rzp_instance.orders.create(options);
        req.body.rzpOrderId = result.id;
        const newServiceRequest = yield serviceRequest_model_1.ServiceRequestModel.create(Object.assign({}, req.body));
        if (newServiceRequest) {
            let service = yield serviceRequest_model_1.ServiceRequestModel.findById(newServiceRequest._id).populate("service");
            const newChatRoom = yield chatroom_model_1.ChatRoomModel.create({ customer: user });
            if (newChatRoom) {
                service = yield serviceRequest_model_1.ServiceRequestModel.findByIdAndUpdate(newServiceRequest._id, { chatRoomId: newChatRoom._id }, { new: true })
                    .populate("service");
            }
            const admin = yield User_1.UserModel.findOne({ role: User_1.UserRole.MAINADMIN });
            const transaction = (0, transaction_controller_1.initializeTransaction)(user, User_1.UserRole.CUSTOMER, admin === null || admin === void 0 ? void 0 : admin._id, newServiceRequest._id, req.body.rzpOrderId, transaction_model_1.TransactionType.DEBIT, transaction_model_1.TransactionMedium.WALLET, req.body.orderAmount);
            if (service) {
                return res.status(200).send({
                    message: "Service request sent successfully",
                    success: true,
                    result: service,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to send service request"
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to send service request"
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send service request",
            error: error,
        });
    }
});
exports.createServiceRequest = createServiceRequest;
const fetchServiceRequestsByUserId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type, userRole } = req.body;
        let serviceRequests;
        let serviceStatusFilter;
        if (type == 'Pending') {
            if (userRole == User_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: serviceRequest_model_1.ServiceStatus.PENDING };
            else
                serviceStatusFilter = { employeeServiceStatus: serviceRequest_model_1.ServiceStatus.PENDING };
        }
        else if (type == 'Completed') {
            if (userRole == User_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: serviceRequest_model_1.ServiceStatus.COMPLETED };
            else
                serviceStatusFilter = { employeeServiceStatus: serviceRequest_model_1.ServiceStatus.COMPLETED };
        }
        else if (type == 'Cancelled') {
            if (userRole == User_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: serviceRequest_model_1.ServiceStatus.CANCELLED };
            else
                serviceStatusFilter = { employeeServiceStatus: serviceRequest_model_1.ServiceStatus.CANCELLED };
        }
        else {
        }
        serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find(Object.assign({ customer: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS }, serviceStatusFilter)).sort({ createdAt: -1 }).populate('service');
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
                message: "Failed to fetch service requests"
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
exports.fetchServiceRequestsByUserId = fetchServiceRequestsByUserId;
const updateServiceRequestTransactionStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { serviceRequestId, status } = req.body;
        const updatedServiceRequest = yield serviceRequest_model_1.ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { trasactionStatus: status });
        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Transaction status updated successfully",
                success: true,
                result: updatedServiceRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update transaction status"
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
exports.updateServiceRequestTransactionStatus = updateServiceRequestTransactionStatus;
const updateServiceRequestStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { serviceRequestId, status } = req.body;
        let updatedServiceRequest;
        if (status == serviceRequest_model_1.ServiceStatus.CANCELLED) {
            updatedServiceRequest = yield serviceRequest_model_1.ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { customerServiceStatus: status, employeeServiceStatus: status, cancelledOn: new Date() });
        }
        else {
            updatedServiceRequest = yield serviceRequest_model_1.ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { customerServiceStatus: status, employeeServiceStatus: status });
        }
        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Service status updated successfully",
                success: true,
                result: updatedServiceRequest,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service status"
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
exports.updateServiceRequestStatus = updateServiceRequestStatus;
const fetchServiceRequestsForEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type } = req.body;
        let serviceRequests;
        if (type == 'Assigned') {
            serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find({ employee: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS, serviceStatus: serviceRequest_model_1.ServiceStatus.PENDING })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });
        }
        else if (type == 'Inprogress') {
            serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find({ employee: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS, serviceStatus: serviceRequest_model_1.ServiceStatus.INPROGRESS })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });
        }
        else if (type == 'Overdue') {
            serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find({ employee: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS, serviceStatus: serviceRequest_model_1.ServiceStatus.STUCK })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });
        }
        else if (type == 'Completed') {
            serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find({ employee: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS, serviceStatus: serviceRequest_model_1.ServiceStatus.COMPLETED })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });
        }
        else {
            serviceRequests = yield serviceRequest_model_1.ServiceRequestModel.find({
                employee: req.body.user, transactionStatus: serviceRequest_model_1.TransactionStatus.SUCCESS,
                $or: [
                    { serviceStatus: serviceRequest_model_1.ServiceStatus.PENDING },
                    { serviceStatus: serviceRequest_model_1.ServiceStatus.INPROGRESS },
                    { serviceStatus: serviceRequest_model_1.ServiceStatus.STUCK },
                ]
            })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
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
                message: "Failed to fetch service requests"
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
exports.fetchServiceRequestsForEmployee = fetchServiceRequestsForEmployee;
