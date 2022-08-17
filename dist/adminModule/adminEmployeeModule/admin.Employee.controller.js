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
exports.fetchEmployee = exports.addEmployee = exports.fetchAssignedEmployee = exports.assignTask = exports.fetchAllEmployee = void 0;
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const fetchAllEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { managers, admins } = req.body;
        let conditions = { $or: [{ employeeType: employee_model_1.EmployeeType.EMPLOYEE }] };
        if (managers) {
            conditions.$or.push({ employeeType: employee_model_1.EmployeeType.MANAGER });
        }
        if (admins) {
            conditions.$or.push({ employeeType: employee_model_1.EmployeeType.ADMIN });
        }
        const employees = yield employee_model_1.EmployeeModel.find(conditions);
        if (employees) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: employees,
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
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        });
    }
});
exports.fetchAllEmployee = fetchAllEmployee;
const assignTask = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { service_Id, employee_Id, status } = req.body;
        yield work_order_model_1.WorkOrderModel.findByIdAndUpdate(service_Id, { employeeServiceStatus: status, employee: employee_Id }, { new: true });
        const workOrder = yield work_order_model_1.WorkOrderModel.findById(service_Id).populate('customer').populate('employee');
        if (workOrder) {
            return res.status(200).send({
                message: "Task assigned successfully",
                success: true,
                result: workOrder,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to assign service"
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
        const employee = yield employee_model_1.EmployeeModel.findOne({ accountNumber: req.body.accountNumber, phone: req.body.phone, email: req.body.email });
        if (employee) {
            return res.status(200).send({
                message: "Employee already exist",
                success: false,
                result: employee,
            });
        }
        else {
            req.body.accessControlList = JSON.parse(req.body.accessControlList);
            yield employee_model_1.EmployeeModel.create(req.body);
            return res.status(200).send({
                message: "Employee added successfully",
                success: true,
                result: employee,
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to add employee",
            error: err,
        });
    }
});
exports.addEmployee = addEmployee;
const fetchEmployee = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const employees = yield employee_model_1.EmployeeModel.findOne({ email: req.body.email });
        if (employees) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: employees,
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
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        });
    }
});
exports.fetchEmployee = fetchEmployee;
