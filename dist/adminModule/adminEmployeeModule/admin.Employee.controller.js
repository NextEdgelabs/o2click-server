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
exports.deleteEmployee = exports.changeEmployeeStatus = exports.updateProfileDetails = exports.removeProfileImage = exports.changeProfileImage = exports.fetchLoginUser = exports.fetchAllServices = exports.fetchOrderWithEmployeeId = exports.updateEmployeeDetails = exports.fetchEmployeeDetailsWithId = exports.fetchEmployee = exports.addEmployee = exports.fetchAssignedEmployee = exports.assignTask = exports.fetchAllEmployee = void 0;
const chatroom_model_1 = require("./../../appModule/chatModule/chatroom.model");
const service_model_1 = require("../../appModule/serviceModule/service.model");
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const notification_1 = require("./../../appModule/notificationModule/notification");
const notification_controller_1 = require("./../../appModule/notificationModule/notification.controller");
const fileUpload_1 = require("../../utils/generic/fileUpload");
const fetchAllEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { managers, admins, value, searchString } = req.body;
        let conditions = {
            $or: [
                {
                    employeeType: employee_model_1.EmployeeType.EMPLOYEE,
                    isDeleted: false,
                },
            ],
        };
        if (managers) {
            conditions.$or.push({
                employeeType: employee_model_1.EmployeeType.MANAGER,
                isDeleted: false,
            });
        }
        if (value == "zero") {
            conditions["assignedCount"] = 0;
        }
        if (value == "lessThen3") {
            conditions["assignedCount"] = { $lt: 3 };
        }
        if (value == "greaterThenThree") {
            conditions["assignedCount"] = { $gte: 3 };
        }
        if (admins) {
            conditions.$or.push({
                employeeType: employee_model_1.EmployeeType.ADMIN,
                isDeleted: false,
            });
        }
        if (searchString != "") {
            conditions = { fullName: { $regex: searchString, $options: "i" } };
        }
        const employees = yield employee_model_1.EmployeeModel.find(conditions);
        if (employees) {
            return res.status(200).send({
                message: "Employee fetched successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch employee",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch Employee requests",
            error: err,
        });
    }
});
exports.fetchAllEmployee = fetchAllEmployee;
const assignTask = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { service_Id, employee_Id, status } = req.body;
        const oldAssignedOrder = yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(service_Id, { employeeServiceStatus: status, employee: employee_Id });
        if (oldAssignedOrder && oldAssignedOrder.employee != null) {
            const oldAssignedEmployee = yield employee_model_1.EmployeeModel.findById(oldAssignedOrder.employee);
            if (oldAssignedEmployee) {
                const titleAndBody = {
                    title: "Work Reassigned",
                    body: "A work order was assgined to another employee",
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: oldAssignedEmployee.fcmTokens, data: {
                        featureId: oldAssignedOrder._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: oldAssignedOrder._id, notificationData: {} }, titleAndBody), { remarks: "", employee: oldAssignedOrder.employee, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                (0, notification_controller_1.sendPushNotification)(notificationDetails);
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
        }
        const workOrder = yield work_order_model_1.WorkOrderModel.findById(service_Id)
            .populate("customer")
            .populate("employee");
        if (workOrder) {
            const chatRoom = yield chatroom_model_1.ChatRoomModel.findByIdAndUpdate(workOrder.chatRoomId, {
                employee: workOrder.employee,
            });
            const customer = workOrder.customer;
            const employee = workOrder.employee;
            if (customer) {
                const fcmTokens = customer.fcmTokens;
                const titleAndBody = {
                    title: "Service update",
                    body: "Your work is assigned to a representative",
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                        featureId: workOrder._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: workOrder._id, notificationData: {} }, titleAndBody), { remarks: "", customer: workOrder.customer, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                (0, notification_controller_1.sendPushNotification)(notificationDetails);
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
            if (employee) {
                const fcmTokens = employee.fcmTokens;
                const titleAndBody = {
                    title: "New Work Received",
                    body: "Tap to open",
                };
                let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                        featureId: workOrder._id,
                        type: notification_1.NotificationType.ORDER,
                    }, featureId: workOrder._id, notificationData: {} }, titleAndBody), { remarks: "", employee: workOrder.employee, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.ORDER });
                (0, notification_controller_1.sendPushNotification)(notificationDetails);
                (0, notification_controller_1.createNotification)(notificationDetails);
            }
            return res.status(200).send({
                message: "Task assigned successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to assign service",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to assign service",
            error: err,
        });
    }
});
exports.assignTask = assignTask;
const fetchAssignedEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const assignedEmployee = yield employee_model_1.EmployeeModel.findOne({ _id: id });
        if (assignedEmployee) {
            return res.status(200).send({
                message: "Fetched assigned employee information successfully",
                success: true,
                result: assignedEmployee,
            });
        }
        else {
            return res.status(200).send({
                message: "No information",
                success: true,
                result: assignedEmployee,
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch the information",
            error: err,
        });
    }
});
exports.fetchAssignedEmployee = fetchAssignedEmployee;
const addEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        req.body.documents = [];
        let imageUrl;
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
            imageUrl = req.body.documents[0].fileUrl;
        }
        else {
            imageUrl = "";
        }
        const employee = yield employee_model_1.EmployeeModel.findOne({
            $or: [
                { accountNumber: req.body.accountNumber },
                { email: req.body.email },
                { phone: req.body.phone },
            ],
        });
        if (employee) {
            return res.status(200).send({
                message: employee.accountNumber == req.body.accountNumber
                    ? "Account number already exist"
                    : employee.email == req.body.email
                        ? "Email already exist "
                        : employee.phone == req.body.phone
                            ? "phone number already exist"
                            : "",
                success: false,
                result: employee,
            });
        }
        else {
            req.body.accessControlList = JSON.parse(req.body.accessControlList);
            if (req.body.employeeType == 'Manager') {
                req.body.service = JSON.parse(req.body.service);
            }
            yield employee_model_1.EmployeeModel.create(Object.assign(Object.assign({}, req.body), { imageUrl: imageUrl }));
            return res.status(200).send({
                message: "Employee added successfully",
                success: true,
                result: employee,
            });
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
exports.addEmployee = addEmployee;
const fetchEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const employees = yield employee_model_1.EmployeeModel.findOne({ email: req.body.email });
        if (employees) {
            return res.status(200).send({
                message: "Employee fetched successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch employee",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.fetchEmployee = fetchEmployee;
const fetchEmployeeDetailsWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { employeeId } = req.params;
        const workOrder = yield employee_model_1.EmployeeModel.findOne({ _id: employeeId })
            .populate("service")
            .populate("customer");
        if (workOrder) {
            return res.status(200).send({
                message: "employee details fetched with id successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new workorder",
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
exports.fetchEmployeeDetailsWithId = fetchEmployeeDetailsWithId;
const updateEmployeeDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        let imageUrl;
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
        req.body.accessControlList = JSON.parse(req.body.accessControlList);
        if (req.body.employeeType == "Manager") {
            req.body.service = JSON.parse(req.body.service);
        }
        const updatedEmployee = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, Object.assign(Object.assign({}, req.body), { imageUrl: imageUrl }), { new: true });
        if (updatedEmployee) {
            return res.status(200).send({
                message: "Employee details updated successfully",
                success: true,
                result: updatedEmployee,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update employee details",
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
exports.updateEmployeeDetails = updateEmployeeDetails;
const fetchOrderWithEmployeeId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { _id } = req.body;
        const workorderDetails = yield work_order_model_1.WorkOrderModel.find({
            employee: _id,
        }).populate("customer");
        if (workorderDetails) {
            return res.status(200).send({
                message: "workOrder details fetch with respect to employee id successfully",
                success: true,
                result: workorderDetails,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetchworkOrder details ",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetchworkOrder details",
            error: err,
        });
    }
});
exports.fetchOrderWithEmployeeId = fetchOrderWithEmployeeId;
const fetchAllServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        var services = yield service_model_1.ServiceModel.find().sort({ createdAt: 1 });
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
const fetchLoginUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const employees = yield employee_model_1.EmployeeModel.findOne({ phone: req.body.phone });
        if (employees) {
            return res.status(200).send({
                message: "Employee fetched successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch employee",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.fetchLoginUser = fetchLoginUser;
const changeProfileImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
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
                    if (extension == "png" ||
                        extension == "jpg" ||
                        extension == "jpeg" ||
                        extension == "jfif") {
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
        const employees = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, {
            imageUrl: imageUrl,
        });
        if (employees) {
            return res.status(200).send({
                message: "Employee profile image changed successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update employee profile image",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.changeProfileImage = changeProfileImage;
const removeProfileImage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const employees = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, {
            imageUrl: "",
        });
        if (employees) {
            return res.status(200).send({
                message: "Employee profile image removed successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to removed employee profile image",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.removeProfileImage = removeProfileImage;
const updateProfileDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, address, email, id } = req.body;
        const employees = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, {
            fullName: name,
            email: email,
            empAddress: address,
        });
        if (employees) {
            return res.status(200).send({
                message: "Employee profile details updated successfully",
                success: true,
                result: employees,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update employee profile details",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.updateProfileDetails = updateProfileDetails;
const changeEmployeeStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, status } = req.body;
        const employee = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, { isDeleted: status }, { new: true });
        if (employee) {
            return res.status(200).send({
                success: true,
                result: employee,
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
exports.changeEmployeeStatus = changeEmployeeStatus;
const deleteEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const employee = yield employee_model_1.EmployeeModel.findByIdAndUpdate(id, { isDeleted: true, isActive: false }, { new: true });
        if (employee) {
            return res.status(200).send({
                success: true,
                result: employee,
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
exports.deleteEmployee = deleteEmployee;
