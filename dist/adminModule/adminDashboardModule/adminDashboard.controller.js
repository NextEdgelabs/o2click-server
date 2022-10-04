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
exports.fetchDashboardData = void 0;
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
const customer_model_1 = require("../../appModule/customerModule/customer.model");
const fetchDashboardData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { user, accessUserRole } = req.body;
        const today = new Date();
        today.getFullYear();
        today.getMonth();
        var start = new Date();
        start.setHours(0, 0, 0, 0);
        var end = new Date();
        end.setHours(23, 59, 59, 999);
        const startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
        let workOrderCondition = {};
        let employeeCondition = { employeeType: { $ne: employee_model_1.EmployeeType.ADMIN } };
        let orderCondition = { createdAt: { $gt: startDate, $lt: endDate } };
        let completeCondition = { customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED };
        let pendingCondition = { customerServiceStatus: work_order_model_1.ServiceStatus.PENDING };
        if (accessUserRole != "Admin") {
            workOrderCondition.manager = user;
            employeeCondition.employeeType = employee_model_1.EmployeeType.EMPLOYEE;
            orderCondition.manager = user;
            pendingCondition.manager = user;
            completeCondition.manager = user;
        }
        const workOrders = yield work_order_model_1.WorkOrderModel.find(workOrderCondition).countDocuments();
        const employees = yield employee_model_1.EmployeeModel.find(employeeCondition).countDocuments();
        const users = yield customer_model_1.CustomerModel.find({ isDeleted: false, }).countDocuments();
        const pending = yield work_order_model_1.WorkOrderModel.find(pendingCondition).countDocuments();
        const completed = yield work_order_model_1.WorkOrderModel.find(completeCondition).countDocuments();
        const order = yield work_order_model_1.WorkOrderModel.find(orderCondition).countDocuments();
        const todaysOrder = yield work_order_model_1.WorkOrderModel.find({ createdAt: { $gte: start, $lt: end } }).countDocuments();
        if (workOrders ||
            employees ||
            users ||
            pending ||
            completed ||
            order ||
            todaysOrder) {
            return res.status(200).send({
                message: "Dashboard details fetched successfully",
                success: true,
                result: {
                    workorders: workOrders,
                    employees: employees,
                    users: users,
                    order: order,
                    pending: pending,
                    completed: completed,
                    todaysOrder: todaysOrder,
                },
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch dashboard details",
            });
        }
    }
    catch (e) {
        return res.status(200).json({
            success: false,
            error: e,
        });
    }
});
exports.fetchDashboardData = fetchDashboardData;
