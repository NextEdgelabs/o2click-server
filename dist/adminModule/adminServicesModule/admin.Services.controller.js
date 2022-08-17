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
exports.updateServices = exports.AddServices = exports.fetchAllServices = void 0;
const service_model_1 = require("../../appModule/serviceModule/service.model");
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
const AddServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { express, normal, description, name } = req.body;
        console.log(req.body);
        const price = {
            'normal': normal,
            'express': express
        };
        const newService = yield service_model_1.ServiceModel.create(Object.assign(Object.assign({}, req.body), { price: price }));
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
exports.AddServices = AddServices;
const updateServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { _id } = req.body;
        const updatedService = yield service_model_1.ServiceModel.findByIdAndUpdate(_id, { $set: req.body }, { new: true });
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
                message: "Failed to update service"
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
exports.updateServices = updateServices;
