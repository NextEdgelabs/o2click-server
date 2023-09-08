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
exports.redirectToNotification = exports.fetchNewNotification = exports.fetchNotification = void 0;
const notification_1 = require("../../appModule/notificationModule/notification");
const withdrawRequest_model_1 = require("../../appModule/transactionModule/withdrawRequest.model");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const chatroom_model_1 = require("../../appModule/chatModule/chatroom.model");
const fetchNotification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, accessUserRole } = req.body;
        let conditions = { $or: [] };
        if (accessUserRole == "Manager") {
            conditions.$or.push({ manager: user });
        }
        else if (accessUserRole == "Admin") {
            conditions.$or.push({ manager: { $exists: false } });
        }
        const notification = yield notification_1.NotificationModel.find(conditions).sort({ createdAt: -1 });
        if (notification) {
            return res.status(200).send({
                message: "notification fetched successfully",
                success: true,
                result: notification,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch notification",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch notification requests",
            error: err,
        });
    }
});
exports.fetchNotification = fetchNotification;
const fetchNewNotification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, accessUserRole } = req.body;
        let conditions = { $or: [], isViewed: false };
        if (accessUserRole == "Manager") {
            conditions.$or.push({ manager: user });
        }
        else if (accessUserRole == "Admin") {
            conditions.$or.push({ manager: { $exists: false } });
        }
        const notification = yield notification_1.NotificationModel.find(conditions);
        if (notification) {
            return res.status(200).send({
                message: "notification fetched successfully",
                success: true,
                result: notification,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch notification",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch notification requests",
            error: err,
        });
    }
});
exports.fetchNewNotification = fetchNewNotification;
const redirectToNotification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id, notificationId } = req.body;
        const order = yield work_order_model_1.WorkOrderModel.find({ _id: id });
        const transaction = yield withdrawRequest_model_1.WithdrawRequestModel.find({ _id: id });
        const message = yield chatroom_model_1.ChatRoomModel.find({ _id: id }).populate({ path: 'workOrder', model: work_order_model_1.WorkOrderModel });
        yield notification_1.NotificationModel.findByIdAndUpdate(notificationId, {
            isViewed: true,
        });
        if (order || transaction || message) {
            return res.status(200).send({
                message: "redirected successfully",
                success: true,
                result: {
                    order,
                    transaction,
                    message,
                },
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to redirected",
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch notification requests",
            error: err,
        });
    }
});
exports.redirectToNotification = redirectToNotification;
