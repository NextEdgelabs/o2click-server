import { Response, Request, NextFunction } from "express";
import { ErrorResponse } from "../../utils/errorResponse";
import { UserRole } from "../chatModule/message.model";
import { CustomerModel } from "../customerModule/customer.model";
import { EmployeeModel } from "../employeeModule/employee.model";
import { NotificationModel } from "./notification";
const fetch = require("node-fetch");
const index = require('../../index');


export const sendPushNotification = async (notificationDetails: any) => {
    let putItem = new Promise(async (res, rej) => {
        try {
            notificationDetails.notification.sound = "default";
            notificationDetails.data.click_action = "FLUTTER_NOTIFICATION_CLICK";
            //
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
                .then((value: any) => {
                    res(true);
                })
                .catch((error: any) => {
                    console.log(error);
                    rej(false);
                });
        } catch (error) {
            rej(false);
        }
    });
    const result = await putItem;
    return result;
};


export const createNotification = async (notificationDetails: any) => {
    let putItem = new Promise(async (res, rej) => {

        try {
            // let isUser;
            // if (notificationDetails.customer) {
            //     isUser = await CustomerModel.findById(notificationDetails.customer);
            // } else if (notificationDetails.employee) {
            //     isUser = await EmployeeModel.findById(notificationDetails.employee);
            // } else if (notificationDetails.manager) {
            //     isUser = await EmployeeModel.findById(notificationDetails.manager);
            // }

            // if (!isUser) {
            //     return rej(false);
            // }

            let notification;

            notification = await NotificationModel.create({
                customer: notificationDetails.customer,
                employee: notificationDetails.employee,
                manager: notificationDetails.manager,
                senderName: notificationDetails.senderName,
                avatar: notificationDetails.avatar,
                featureId: notificationDetails.featureId,
                title: notificationDetails.title,
                body: notificationDetails.body,
                // remarks: notificationDetails.remarks,
                thumbnail: notificationDetails.thumbnail,
                type: notificationDetails.notificationtype,
            });
            // res(true);
            if (notification.manager != null && notification.manager != undefined) {
                index.ioObject.sockets.emit('new-admin-notification', notification);
            }
            if(notificationDetails.notificationtype == "Order"){
                index.ioObject.sockets.emit('new-admin-notification', notification);
            }
            if (notification) res(true);
            else rej(false);

        } catch (e) {
            console.log(e);
            rej(false);
        }
    });
    const result = await putItem;
    return result;
};

export const updateViewState = async (
    req: any,
    res: Response,
    next: NextFunction
) => {
    const { body } = req;
    const { notificationId, userId, userRole } = body;

    //   let isUser;
    //   if (userRole == UserRole.CUSTOMER) {
    //     isUser = await CustomerModel.findById(userId[0]);
    //   } else {
    //     isUser = await EmployeeModel.findById(userId[0]);
    // }
    //   if (!isUser) {
    //     return next(new ErrorResponse(`User not found by this id: ${userId}`, 404));
    //   }

    const notification = await NotificationModel.findByIdAndUpdate(
        notificationId,
        { isViewed: true },
        { runValidators: true, new: true }
    );

    if (notification) {
        return res.status(200).json({
            message: "Notification updated successfully",
            success: true,
            result: notification,
        });

    } else {
        return res.status(400).json({
            message: "Failed to updated notification",
            success: false
        });
    }

};


export const fetchUserNotifcation = async (
    req: any,
    res: Response,
    next: NextFunction
) => {
    const { body } = req;
    const { user, userRole, toSkip, limit } = body;
    let isUser;
    if (userRole == UserRole.CUSTOMER) {
        isUser = await CustomerModel.findById(user);
    } else {
        isUser = await EmployeeModel.findById(user);
    }

    if (!isUser) {
        return next(new ErrorResponse(`User not found by this id: ${user}`, 404));
    }

    let notificationFilter =
        userRole == UserRole.CUSTOMER
            ? { customer: user }
            : userRole == UserRole.EMPLOYEE ? { employee: user }
                : { manager: user };

    const notification = await NotificationModel.find({
        ...notificationFilter,
    }).sort({ createdAt: -1 }).skip(toSkip).limit(limit);

    if (notification) {
        return res.status(200).json({
            message: "Notifications fetched successfully",
            success: true,
            result: notification,
        });

    } else {
        return res.status(400).json({
            message: "Failed to fetch notifications",
            success: false
        });
    }

};

export const fetchNewNotifcationCount = async (
    req: any,
    res: Response,
    next: NextFunction
) => {
    const { body } = req;
    const { user, userRole } = body;
    let isUser;
    if (userRole == UserRole.CUSTOMER) {
        isUser = await CustomerModel.findById(user);
    } else {
        isUser = await EmployeeModel.findById(user);
    }
    if (!isUser) {
        return next(new ErrorResponse(`User not found by this id: ${user}`, 404));
    }

    let notificationFilter =
        userRole == UserRole.CUSTOMER
            ? { customer: user }
            : userRole == UserRole.EMPLOYEE ? { employee: user }
                : { manager: user };

    const count = await NotificationModel.find({ ...notificationFilter, isViewed: false }).countDocuments()
    return res.status(200).json({
        success: true,
        count: count,
        message: "Notification count fetched successfully",
    });
};

export const fetchUserNewNotifcation = async (
    req: any,
    res: Response,
    next: NextFunction
) => {
    const { body } = req;
    const { userId, userRole, startDate, endDate } = body;
    let isUser;
    if (userRole == UserRole.CUSTOMER) {
        isUser = await CustomerModel.findById(userId[0]);
    } else {
        isUser = await EmployeeModel.findById(userId[0]);
    }
    if (!isUser) {
        return next(new ErrorResponse(`User not found by this id: ${userId}`, 404));
    }

    let notificationFilter =
        userRole == UserRole.CUSTOMER
            ? { customer: userId }
            : userRole == UserRole.EMPLOYEE ? { employee: userId }
                : { manager: userId };

    const notification = await NotificationModel.find({
        ...notificationFilter,
        isViewed: false,
        createdAt: {
            $gte: new Date(startDate),
            $lt: new Date(endDate),
        },
    });
    // .populate("user", { firstName: 1, lastName: 1, phone: 1 });
    return res.status(200).json({
        message: "Success",
        count: notification,
        type: true,
        result: notification,
    });
};

