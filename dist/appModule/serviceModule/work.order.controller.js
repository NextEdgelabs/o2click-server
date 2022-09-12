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
exports.checkEligibiltyForInstantCashbackDiscount = exports.submitFeedback = exports.fetchWorkOrdersForEmployee = exports.updateWorkOrderStatus = exports.updateWorkOrderTransactionStatus = exports.fetchChatRoomById = exports.fetchWorkOrdersByUserId = exports.createWorkOrder = void 0;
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
const createWorkOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { dueDate, user, service, totalAmount, walletAmount, cashAmount } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        req.body.customer = user;
        req.body.customerDueDate = dueDate;
        req.body.employeeDueDate = dueDate;
        req.body.isUrgent = JSON.parse(req.body.isUrgent);
        req.body.cashbackAmount = Number(req.body.cashbackAmount);
        req.body.cashbackGiven = JSON.parse(req.body.cashbackGiven);
        req.body.wasInstantCashback = JSON.parse(req.body.wasInstantCashback);
        let updatedWalletCustomer;
        if (walletAmount > 0) {
            const customer = yield customer_model_1.CustomerModel.findById(user);
            if (!customer || customer.walletBalance < walletAmount) {
                return res.status(200).send({
                    success: false,
                    message: "Insufficient wallet balance"
                });
            }
        }
        const defaultCutPercent = 10;
        const config = yield appConfig_model_1.AppConfigModel.findOne({ type: "EmployeeCut" });
        if (config) {
            if (config.value.isPercentage) {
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
                    if (extension == 'mp3') {
                        req.body.audioNotes.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response.Location
                        });
                    }
                    else {
                        req.body.documents.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response.Location
                        });
                    }
                }
            }
        }
        const managers = yield employee_model_1.EmployeeModel.find({
            employeeType: employee_model_1.EmployeeType.MANAGER,
            service: service,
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
                        transactionStatus: work_order_model_1.TransactionStatus.SUCCESS
                    }).countDocuments();
                    ordersAssignedCount.push(ordersCount);
                }
                const minCount = Math.min(...ordersAssignedCount);
                const index = ordersAssignedCount.indexOf(minCount);
                req.body.manager = managers[index]._id;
            }
        }
        if (cashAmount > 0) {
            var options = {
                amount: Math.round(cashAmount * 100),
                currency: "INR",
                receipt: `O2 Click order`,
            };
            let result = yield config_1.rzp_instance.orders.create(options);
            req.body.rzpOrderId = result.id;
        }
        else if (walletAmount > 0 && cashAmount <= 0) {
            updatedWalletCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, {
                $inc: { walletBalance: -walletAmount }
            }, { new: true });
            if (updatedWalletCustomer) {
                req.body.transactionStatus = work_order_model_1.TransactionStatus.SUCCESS;
            }
        }
        const newWorkOrder = yield work_order_model_1.WorkOrderModel.create(Object.assign({}, req.body));
        if (newWorkOrder) {
            let workOrder = yield work_order_model_1.WorkOrderModel.findById(newWorkOrder._id).populate("service");
            const newChatRoom = yield chatroom_model_1.ChatRoomModel.create({ customer: user, manager: req.body.manager, workOrder: newWorkOrder._id });
            if (newChatRoom) {
                workOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(newWorkOrder._id, {
                    chatRoomId: newChatRoom._id
                }, { new: true })
                    .populate("service");
            }
            if (updatedWalletCustomer || cashAmount > 0) {
                const transaction = yield (0, transaction_controller_1.initializeTransaction)({
                    customer: user,
                    workOrder: newWorkOrder._id,
                    razorPayId: req.body.rzpOrderId,
                    service: newWorkOrder.service,
                    transactionStatus: cashAmount > 0 ? work_order_model_1.TransactionStatus.PENDING : work_order_model_1.TransactionStatus.SUCCESS,
                    transactionType: transaction_model_1.TransactionType.DEBIT,
                    transactionMedium: (walletAmount > 0 && cashAmount > 0) ? transaction_model_1.TransactionMedium.HYBRID
                        : cashAmount > 0 ? transaction_model_1.TransactionMedium.CASH
                            : transaction_model_1.TransactionMedium.WALLET,
                    transactionFor: transaction_model_1.TransactionFor.WORKORDER,
                    cashAmount: Number(cashAmount),
                    walletAmount: Number(walletAmount),
                    totalAmount: Number(totalAmount),
                });
            }
            if (workOrder) {
                return res.status(200).send({
                    message: "Service request sent successfully",
                    success: true,
                    result: workOrder,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to place service request order"
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to place service request order"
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
        const { type, userRole } = req.body;
        let workOrders;
        let serviceStatusFilter;
        if (type == 'Pending') {
            if (userRole == message_model_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: work_order_model_1.ServiceStatus.PENDING };
            else
                serviceStatusFilter = { employeeServiceStatus: work_order_model_1.ServiceStatus.PENDING };
        }
        else if (type == 'Completed') {
            if (userRole == message_model_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED };
            else
                serviceStatusFilter = { employeeServiceStatus: work_order_model_1.ServiceStatus.COMPLETED };
        }
        else if (type == 'Cancelled') {
            if (userRole == message_model_1.UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: work_order_model_1.ServiceStatus.CANCELLED };
            else
                serviceStatusFilter = { employeeServiceStatus: work_order_model_1.ServiceStatus.CANCELLED };
        }
        else {
        }
        workOrders = yield work_order_model_1.WorkOrderModel.find(Object.assign({ customer: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS }, serviceStatusFilter)).sort({ createdAt: -1 }).populate('service');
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
                message: "Failed to fetch chat room"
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
        const { workOrderId, status } = req.body;
        const updatedWorkOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { trasactionStatus: status });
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
exports.updateWorkOrderTransactionStatus = updateWorkOrderTransactionStatus;
const updateWorkOrderStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId, status, roleToUpdate } = req.body;
        let updatedServiceRequest;
        if (status == work_order_model_1.ServiceStatus.CANCELLED) {
            const existingServiceRequest = yield work_order_model_1.WorkOrderModel.findById(workOrderId).populate('service');
            if (existingServiceRequest) {
                let dateAfter24Hrs = new Date(existingServiceRequest.createdAt.getTime() + (24 * 60 * 60 * 1000));
                let diff = (dateAfter24Hrs.getTime() - new Date().getTime()) / 1000;
                if (diff > 0) {
                    updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { customerServiceStatus: status, employeeServiceStatus: status, cancelledOn: new Date() }, { new: true })
                        .populate('service');
                }
                else {
                    return res.status(200).send({
                        success: false,
                        message: "Cannot cancel service after 24 hours",
                        result: existingServiceRequest
                    });
                }
            }
        }
        else if (status == work_order_model_1.ServiceStatus.COMPLETED) {
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE)
                updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status, completedOn: new Date() }, { new: true })
                    .populate('service');
        }
        else {
            if (roleToUpdate == message_model_1.UserRole.EMPLOYEE) {
                if (status == work_order_model_1.ServiceStatus.STUCK) {
                    updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status, stuckReason: req.body.stuckReason }, { new: true })
                        .populate('service');
                }
                else {
                    updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status }, { new: true })
                        .populate('service');
                }
            }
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
exports.updateWorkOrderStatus = updateWorkOrderStatus;
const fetchWorkOrdersForEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { type } = req.body;
        let serviceRequests;
        if (type == 'Assigned') {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({ employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED })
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
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({ employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, employeeServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS })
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
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({ employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, employeeServiceStatus: work_order_model_1.ServiceStatus.STUCK })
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
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({ employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, employeeServiceStatus: work_order_model_1.ServiceStatus.COMPLETED })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });
        }
        else if (type == 'Urgent') {
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({ employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS, employeeServiceStatus: { $ne: work_order_model_1.ServiceStatus.COMPLETED }, isUrgent: true })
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
            serviceRequests = yield work_order_model_1.WorkOrderModel.find({
                employee: req.body.user, transactionStatus: work_order_model_1.TransactionStatus.SUCCESS,
                $or: [
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.ASSIGNED },
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.INPROGRESS },
                    { employeeServiceStatus: work_order_model_1.ServiceStatus.STUCK },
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
exports.fetchWorkOrdersForEmployee = fetchWorkOrdersForEmployee;
const submitFeedback = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId, rating, feedback } = req.body;
        const updatedServiceRequest = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { feedback: { "rating": rating, "feedback": feedback } }, { new: true })
            .populate('service');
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
                message: "Failed to submit feedback"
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
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED
        }).sort({ createdAt: -1 });
        if (previousOrders) {
            let discountedAmount = 0;
            const cashbackConfig = yield appConfig_model_1.AppConfigModel.findOne({ type: "Cashback" });
            if (cashbackConfig && previousOrders.length >= (cashbackConfig.value["orderCount"])) {
                const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
                discountedAmount = isPercent ?
                    ((cashbackConfig.value["amountPerOrder"]["value"] * totalAmount) / 100)
                    : cashbackConfig.value["amountPerOrder"]["value"];
            }
            return res.status(200).send({
                message: "Checked successfully",
                success: true,
                isEligible: (cashbackConfig && previousOrders.length >= (cashbackConfig.value["orderCount"])),
                discountedAmount: discountedAmount
            });
        }
        else {
            return res.status(200).send({
                success: false,
                isEligible: false,
                message: "Failed to check eligibility"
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
