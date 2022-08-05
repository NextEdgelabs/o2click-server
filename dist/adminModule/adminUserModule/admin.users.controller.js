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
exports.fetchUserEnrollService = exports.fetchAllUsers = void 0;
const customer_model_1 = require("../../appModule/customerModule/customer.model");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const fetchAllUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const users = yield customer_model_1.CustomerModel.find().sort({ createdAt: 1 });
        if (users) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: users,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch users"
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
exports.fetchAllUsers = fetchAllUsers;
const fetchUserEnrollService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const enrolledService = yield work_order_model_1.WorkOrderModel.find({ customer: id }).sort({ createdAt: 1 }).populate('service').populate('employee');
        if (enrolledService) {
            return res.status(200).send({
                message: "Fetched services successfully",
                success: true,
                result: enrolledService,
            });
        }
        else {
            return res.status(200).send({
                message: "No services found",
                success: true,
                result: enrolledService,
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch the services",
            error: err,
        });
    }
});
exports.fetchUserEnrollService = fetchUserEnrollService;
