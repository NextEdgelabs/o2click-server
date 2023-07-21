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
exports.fetchTaskData = exports.fetchRevenueData = exports.fetchDashboardData = void 0;
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const transaction_model_1 = require("../../appModule/transactionModule/transaction.model");
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
const customer_model_1 = require("../../appModule/customerModule/customer.model");
const fetchDashboardData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { user, accessUserRole, startDate, endDate } = req.body;
        const today = new Date();
        today.getFullYear();
        today.getMonth();
        var start = new Date();
        start.setHours(0, 0, 0, 0);
        var end = new Date();
        end.setHours(23, 59, 59, 999);
        const monthStartDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        const monthEndDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
        let workOrderCondition = {};
        let revenueConditon = {};
        let employeeCondition = { employeeType: { $ne: employee_model_1.EmployeeType.ADMIN } };
        let orderCondition = {
            createdAt: { $gt: monthStartDate, $lt: monthEndDate },
        };
        let userCondition = { isDeleted: false };
        let completeCondition = {
            customerServiceStatus: work_order_model_1.ServiceStatus.COMPLETED,
        };
        let pendingCondition = {
            customerServiceStatus: work_order_model_1.ServiceStatus.PENDING,
        };
        if (startDate != null &&
            startDate != undefined &&
            (endDate == null || endDate == undefined)) {
            workOrderCondition["createdAt"] = { $gte: new Date(startDate) };
            employeeCondition["createdAt"] = { $gte: new Date(startDate) };
            userCondition["createdAt"] = { $gte: new Date(startDate) };
            revenueConditon["createdAt"] = { $gte: new Date(startDate) };
        }
        else if (endDate != null &&
            endDate != undefined &&
            (startDate == null || startDate == undefined)) {
            workOrderCondition["createdAt"] = { $lt: new Date(endDate) };
            employeeCondition["createdAt"] = { $lt: new Date(endDate) };
            userCondition["createdAt"] = { $lt: new Date(endDate) };
            revenueConditon["createdAt"] = { $lt: new Date(endDate) };
        }
        else if (endDate != null &&
            endDate != undefined &&
            startDate != null &&
            startDate != undefined) {
            workOrderCondition["createdAt"] = {
                $gte: new Date(startDate),
                $lt: new Date(endDate),
            };
            employeeCondition["createdAt"] = {
                $gte: new Date(startDate),
                $lt: new Date(endDate),
            };
            revenueConditon["createdAt"] = {
                $gte: new Date(startDate),
                $lt: new Date(endDate),
            };
            userCondition["createdAt"] = {
                $gte: new Date(startDate),
                $lt: new Date(endDate),
            };
        }
        if (accessUserRole != "Admin") {
            workOrderCondition.manager = user;
            employeeCondition.employeeType = employee_model_1.EmployeeType.EMPLOYEE;
            orderCondition.manager = user;
            pendingCondition.manager = user;
            completeCondition.manager = user;
        }
        const workOrders = yield work_order_model_1.WorkOrderModel.find(workOrderCondition).countDocuments();
        const employees = yield employee_model_1.EmployeeModel.find(employeeCondition).countDocuments();
        const users = yield customer_model_1.CustomerModel.find(userCondition).countDocuments();
        const pending = yield work_order_model_1.WorkOrderModel.find(pendingCondition).countDocuments();
        const completed = yield work_order_model_1.WorkOrderModel.find(completeCondition).countDocuments();
        const order = yield work_order_model_1.WorkOrderModel.find(orderCondition).countDocuments();
        const todaysOrder = yield work_order_model_1.WorkOrderModel.find({
            createdAt: { $gte: start, $lt: end },
        }).countDocuments();
        const revenue = yield transaction_model_1.TransactionModel.aggregate([
            {
                $match: Object.assign({}, revenueConditon),
            },
            {
                $group: {
                    _id: "$transactionType",
                    totalAmount: { $sum: "$cashAmount" },
                },
            },
        ]);
        if (workOrders ||
            employees ||
            users ||
            pending ||
            completed ||
            order ||
            todaysOrder ||
            revenue) {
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
                    revenue: revenue,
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
const fetchRevenueData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.body;
        var startDate = new Date(start);
        var endDate = new Date(end);
        var finalRevenue = [];
        var graphFeed = [];
        const debitTransaction = yield transaction_model_1.TransactionModel.aggregate([
            {
                $match: {
                    transactionType: transaction_model_1.TransactionType.DEBIT,
                    createdAt: { $gt: startDate },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            date: "$createdAt",
                            format: "%Y-%m-%d",
                        },
                    },
                    amount: { $sum: "$cashAmount" },
                },
            },
        ]).sort({ _id: 1 });
        const creditTransaction = yield transaction_model_1.TransactionModel.aggregate([
            {
                $match: {
                    transactionType: transaction_model_1.TransactionType.CREDIT,
                    createdAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            date: "$createdAt",
                            format: "%Y-%m-%d",
                        },
                    },
                    amount: { $sum: "$cashAmount" },
                },
            },
        ]).sort({ _id: 1 });
        for (let i = 0; i < debitTransaction.length; i++) {
            finalRevenue.push(debitTransaction[i]);
        }
        for (let i = 0; i < creditTransaction.length; i++) {
            let isExists = false;
            for (let j = 0; j < finalRevenue.length; j++) {
                if (creditTransaction[i]._id == finalRevenue[j]._id) {
                    isExists = true;
                    finalRevenue[j].amount =
                        finalRevenue[j].amount - creditTransaction[i].amount;
                }
            }
            if (!isExists) {
                finalRevenue.push(debitTransaction[i]);
            }
        }
        for (let i = startDate; i < endDate; i.setDate(i.getDate() + 1)) {
            let isExists = false;
            for (let j = 0; j < finalRevenue.length; j++) {
                if (i.toLocaleDateString("en-CA") == finalRevenue[j]._id) {
                    isExists = true;
                    graphFeed.push(finalRevenue[j]);
                }
            }
            if (!isExists) {
                graphFeed.push({ _id: i.toLocaleDateString("en-CA"), amount: 0 });
            }
        }
        if (debitTransaction) {
            return res.status(200).send({
                message: "Revenue data fetched successfully",
                success: true,
                result: graphFeed,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch revenue data ",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch requests",
            error: err,
        });
    }
});
exports.fetchRevenueData = fetchRevenueData;
const fetchTaskData = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { start, end } = req.body;
        var startDate = new Date(start);
        var endDate = new Date(end);
        var graphFeed = [];
        const task = yield work_order_model_1.WorkOrderModel.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                },
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            date: "$createdAt",
                            format: "%Y-%m-%d",
                        },
                    },
                    count: { $sum: 1 },
                },
            },
        ]).sort({ _id: 1 });
        for (let i = startDate; i < endDate; i.setDate(i.getDate() + 1)) {
            let isExists = false;
            for (let j = 0; j < task.length; j++) {
                if (i.toLocaleDateString("en-CA") == task[j]._id) {
                    isExists = true;
                    graphFeed.push(task[j]);
                }
            }
            if (!isExists) {
                graphFeed.push({ _id: i.toLocaleDateString("en-CA"), count: 0 });
            }
        }
        if (task) {
            return res.status(200).send({
                message: "Task data fetched successfully",
                success: true,
                result: graphFeed,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch task data ",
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
exports.fetchTaskData = fetchTaskData;
