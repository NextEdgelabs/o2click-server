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
exports.fetchUserNewNotifcation = exports.fetchNewNotifcationCount = exports.fetchUserNotifcation = exports.updateViewState = exports.createNotification = exports.sendPushNotification = void 0;
const errorResponse_1 = require("../../utils/errorResponse");
const message_model_1 = require("../chatModule/message.model");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const notification_1 = require("./notification");
const fetch = require("node-fetch");
const index = require("../../index");
const sendPushNotification = (notificationDetails) => __awaiter(void 0, void 0, void 0, function* () {
    let putItem = new Promise((res, rej) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            notificationDetails.notification.sound = "default";
            notificationDetails.data.click_action = "FLUTTER_NOTIFICATION_CLICK";
            var notification_body = {
                notification: notificationDetails.notification,
                registration_ids: notificationDetails.fcmTokens,
                data: notificationDetails.data,
            };
            fetch("https://fcm.googleapis.com/fcm/send", {
                method: "POST",
                headers: {
                    Authorization: "key=" + process.env.FCM_API_KEY,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(notification_body),
            })
                .then((value) => {
                res(true);
            })
                .catch((error) => {
                console.log(error);
                rej(false);
            });
        }
        catch (error) {
            rej(false);
        }
    }));
    const result = yield putItem;
    return result;
});
exports.sendPushNotification = sendPushNotification;
const createNotification = (notificationDetails) => __awaiter(void 0, void 0, void 0, function* () {
    let putItem = new Promise((res, rej) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            let notification;
            notification = yield notification_1.NotificationModel.create({
                customer: notificationDetails.customer,
                employee: notificationDetails.employee,
                manager: notificationDetails.manager,
                senderName: notificationDetails.senderName,
                avatar: notificationDetails.avatar,
                featureId: notificationDetails.featureId,
                title: notificationDetails.title,
                body: notificationDetails.body,
                thumbnail: notificationDetails.thumbnail,
                type: notificationDetails.notificationtype,
            });
            console.log(notificationDetails);
            if (notification.manager != null && notification.manager != undefined) {
                index.ioObject.sockets.emit("new-manager-notification", notification);
            }
            if (notification.manager == null && notification.manager == undefined) {
                if (notification.employee != null && notification.type == "Order") {
                    return;
                }
                if (notification.customer != null) {
                    return;
                }
                index.ioObject.sockets.emit("new-admin-notification", notification);
            }
            if (notification)
                res(true);
            else
                rej(false);
        }
        catch (e) {
            console.log(e);
            rej(false);
        }
    }));
    const result = yield putItem;
    return result;
});
exports.createNotification = createNotification;
const updateViewState = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { notificationId, userId, userRole } = body;
    const notification = yield notification_1.NotificationModel.findByIdAndUpdate(notificationId, { isViewed: true }, { runValidators: true, new: true });
    if (notification) {
        return res.status(200).json({
            message: "Notification updated successfully",
            success: true,
            result: notification,
        });
    }
    else {
        return res.status(400).json({
            message: "Failed to updated notification",
            success: false,
        });
    }
});
exports.updateViewState = updateViewState;
const fetchUserNotifcation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { user, userRole, toSkip, limit } = body;
    let isUser;
    if (userRole == message_model_1.UserRole.CUSTOMER) {
        isUser = yield customer_model_1.CustomerModel.findById(user);
    }
    else {
        isUser = yield employee_model_1.EmployeeModel.findById(user);
    }
    if (!isUser) {
        return next(new errorResponse_1.ErrorResponse(`User not found by this id: ${user}`, 404));
    }
    let notificationFilter = userRole == message_model_1.UserRole.CUSTOMER
        ? { customer: user }
        : userRole == message_model_1.UserRole.EMPLOYEE
            ? { employee: user }
            : { manager: user };
    const notification = yield notification_1.NotificationModel.find(Object.assign({}, notificationFilter))
        .sort({ createdAt: -1 })
        .skip(toSkip)
        .limit(limit);
    if (notification) {
        return res.status(200).json({
            message: "Notifications fetched successfully",
            success: true,
            result: notification,
        });
    }
    else {
        return res.status(400).json({
            message: "Failed to fetch notifications",
            success: false,
        });
    }
});
exports.fetchUserNotifcation = fetchUserNotifcation;
const fetchNewNotifcationCount = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { user, userRole } = body;
    let isUser;
    if (userRole == message_model_1.UserRole.CUSTOMER) {
        isUser = yield customer_model_1.CustomerModel.findById(user);
    }
    else {
        isUser = yield employee_model_1.EmployeeModel.findById(user);
    }
    if (!isUser) {
        return next(new errorResponse_1.ErrorResponse(`User not found by this id: ${user}`, 404));
    }
    let notificationFilter = userRole == message_model_1.UserRole.CUSTOMER
        ? { customer: user }
        : userRole == message_model_1.UserRole.EMPLOYEE
            ? { employee: user }
            : { manager: user };
    const count = yield notification_1.NotificationModel.find(Object.assign(Object.assign({}, notificationFilter), { isViewed: false })).countDocuments();
    return res.status(200).json({
        success: true,
        count: count,
        message: "Notification count fetched successfully",
    });
});
exports.fetchNewNotifcationCount = fetchNewNotifcationCount;
const fetchUserNewNotifcation = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { body } = req;
    const { userId, userRole, startDate, endDate } = body;
    let isUser;
    if (userRole == message_model_1.UserRole.CUSTOMER) {
        isUser = yield customer_model_1.CustomerModel.findById(userId[0]);
    }
    else {
        isUser = yield employee_model_1.EmployeeModel.findById(userId[0]);
    }
    if (!isUser) {
        return next(new errorResponse_1.ErrorResponse(`User not found by this id: ${userId}`, 404));
    }
    let notificationFilter = userRole == message_model_1.UserRole.CUSTOMER
        ? { customer: userId }
        : userRole == message_model_1.UserRole.EMPLOYEE
            ? { employee: userId }
            : { manager: userId };
    const notification = yield notification_1.NotificationModel.find(Object.assign(Object.assign({}, notificationFilter), { isViewed: false, createdAt: {
            $gte: new Date(startDate),
            $lt: new Date(endDate),
        } }));
    return res.status(200).json({
        message: "Success",
        count: notification,
        type: true,
        result: notification,
    });
});
exports.fetchUserNewNotifcation = fetchUserNewNotifcation;
