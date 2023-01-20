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
exports.fetchUserEnrollService = exports.fetchUserWithId = exports.fetchAllUsers = void 0;
const customer_model_1 = require("../../appModule/customerModule/customer.model");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const fetchAllUsers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { searchString } = req.body;
        if (searchString == "") {
            var users = yield customer_model_1.CustomerModel.find().sort({ createdAt: 1 });
        }
        else {
            var users = yield customer_model_1.CustomerModel.find({
                $or: [
                    { fullName: { $regex: searchString, $options: "i" } },
                    { "addresses.landmark": { $regex: searchString, $options: "i" } },
                    { "addresses.residence": { $regex: searchString, $options: "i" } },
                    { "addresses.city": { $regex: searchString, $options: "i" } },
                    { "addresses.state": { $regex: searchString, $options: "i" } },
                    { "addresses.pincode": { $regex: searchString, $options: "i" } },
                ],
            });
        }
        if (users) {
            return res.status(200).send({
                message: "User fetched successfully",
                success: true,
                result: users,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch users",
            });
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            message: "Failed to fetch user",
            error: error,
        });
    }
});
exports.fetchAllUsers = fetchAllUsers;
const fetchUserWithId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const user = yield customer_model_1.CustomerModel.findById(id);
        if (user) {
            return res.status(200).send({
                message: "",
                success: true,
                result: user,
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
exports.fetchUserWithId = fetchUserWithId;
const fetchUserEnrollService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.body;
        const enrolledService = yield work_order_model_1.WorkOrderModel.find({ customer: id })
            .sort({ createdAt: 1 })
            .populate("service")
            .populate("employee");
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
