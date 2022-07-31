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
exports.fetchAllRequest = void 0;
const serviceRequest_model_1 = require("../../appModule/serviceModule/serviceRequest.model");
const fetchAllRequest = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const workOrder = yield serviceRequest_model_1.ServiceRequestModel.find({}).populate('customer');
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
exports.fetchAllRequest = fetchAllRequest;
