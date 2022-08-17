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
exports.setCompletedResponse = exports.setFinalServiceStatus = exports.fetchCompletedRequest = exports.fetchOverdueRequest = exports.fetchInprogressRequest = exports.fetchAssignedRequest = exports.fetchNewRequest = exports.fetchworkOrderWithId = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const fetchworkOrderWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { workOrderId } = req.params;
        const workOrder = yield work_order_model_1.WorkOrderModel.findOne({ _id: workOrderId }).populate('customer').populate('employee');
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
                message: "Failed to fetch new workorder"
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
exports.fetchworkOrderWithId = fetchworkOrderWithId;
const fetchNewRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        }
        else {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
        if (workOrder) {
            return res.status(200).send({
                message: "New workorders fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new workorders"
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
exports.fetchNewRequest = fetchNewRequest;
const fetchAssignedRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        }
        else {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
        if (workOrder) {
            return res.status(200).send({
                message: "Assigned workorders fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch assigned workorders"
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
exports.fetchAssignedRequest = fetchAssignedRequest;
const fetchInprogressRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        }
        else {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
        if (workOrder) {
            return res.status(200).send({
                message: "Inprogress workorder fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch inprogress workorder"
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
exports.fetchInprogressRequest = fetchInprogressRequest;
const fetchOverdueRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status, user, accessUserRole } = req.body;
        let workOrder;
        let currentDate = new Date();
        if (accessUserRole == 'Admin') {
            workOrder = yield work_order_model_1.WorkOrderModel.find({
                employeeDueDate: {
                    $lt: currentDate
                }
            }).populate('customer');
        }
        else {
            workOrder = yield work_order_model_1.WorkOrderModel.find({
                employeeDueDate: {
                    $lt: currentDate
                }, manager: user
            }).populate('customer');
        }
        if (workOrder) {
            return res.status(200).send({
                message: "Overdue workorder fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch overdue workorder"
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
exports.fetchOverdueRequest = fetchOverdueRequest;
const fetchCompletedRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        }
        else {
            workOrder = yield work_order_model_1.WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
        if (workOrder) {
            return res.status(200).send({
                message: "Completed workorder fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch completed workorder"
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
exports.fetchCompletedRequest = fetchCompletedRequest;
const setFinalServiceStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { status, service_Id } = req.body;
        const workOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(service_Id, { employeeServiceStatus: status, customerServiceStatus: status }, { new: true }).populate('customer');
        if (workOrder) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch services"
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
        console.log(req.body);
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
        let finalResponse = {
            text: text,
            documents: req.body.documents,
            audioNotes: req.body.audioNotes
        };
        const response = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(workOrderId, { finalResponse: finalResponse }, { new: true }).populate('customer');
        if (response) {
            return res.status(200).send({
                message: "Final response submitted successfully",
                success: true,
                result: response,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to submit final response"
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
