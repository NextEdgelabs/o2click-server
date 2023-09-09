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
exports.deleteMessage = exports.editMessage = exports.approveMessageStatus = exports.fetchNewMessageCount = exports.fetchMessageOfOrderChat = exports.fetchMessages = exports.fetchSingleMessage = exports.createNewMessage = void 0;
const mongodb_1 = require("mongodb");
const fileUpload_1 = require("../../utils/generic/fileUpload");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const notification_1 = require("../notificationModule/notification");
const notification_controller_1 = require("../notificationModule/notification.controller");
const work_order_model_1 = require("../serviceModule/work.order.model");
const chatroom_model_1 = require("./chatroom.model");
const message_model_1 = require("./message.model");
const index = require("../../index");
const createNewMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { sentBy } = req.body;
        const documents = [];
        const audios = [];
        let workOrderId;
        req.body.content = JSON.parse(req.body.content);
        if (req.body.isApproved)
            req.body.isApproved = JSON.parse(req.body.isApproved);
        if (req.body.chatRoom == null || req.body.chatRoom == undefined) {
            let chatRoomDetail = yield chatroom_model_1.ChatRoomModel.findOne({
                workOrder: req.body.workOrderId,
            });
            if (chatRoomDetail) {
                req.body.chatRoom = chatRoomDetail._id;
            }
        }
        if (req.body.accessUserRole == "Admin" ||
            req.body.accessUserRole == "Manager") {
            req.body.isApproved = true;
        }
        if (req.files != null) {
            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let fileName;
                    if (req.body.content.type == "Audio") {
                        fileName = `audio_${new Date().getTime()}.wav`;
                    }
                    else {
                        fileName = `${req.files[key].name}`;
                    }
                    let fileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(fileName, fileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    req.body.content[key] = S3Response.Location;
                    if (!req.body.accessUserRole) {
                        if (req.body.content.type == "Audio") {
                            audios.push({
                                name: fileName,
                                fileUrl: req.body.content[key],
                                date: new Date(),
                            });
                        }
                        else {
                            documents.push({
                                name: fileName,
                                fileUrl: req.body.content[key],
                                date: new Date(),
                            });
                        }
                    }
                }
            }
        }
        req.body.isDelivered = true;
        const newMessage = yield message_model_1.MessageModel.create(Object.assign({}, req.body));
        if (newMessage) {
            index.ioObject.sockets.emit("new-message", yield fetchSingleMessage(newMessage._id));
            if (documents.length > 0 || audios.length > 0) {
                const updatedDocWorkOrder = yield work_order_model_1.WorkOrderModel.findOneAndUpdate({ chatRoomId: req.body.chatRoom }, { $push: { documents: documents, audioNotes: audios } });
                if (updatedDocWorkOrder) {
                    workOrderId = updatedDocWorkOrder._id;
                }
            }
            const msg = yield message_model_1.MessageModel.findById(newMessage._id);
            let sender;
            let receiverName = "";
            if (sentBy == message_model_1.UserRole.CUSTOMER) {
                sender = yield customer_model_1.CustomerModel.findById(req.body.sender);
            }
            else if (sentBy == message_model_1.UserRole.EMPLOYEE) {
                sender = yield employee_model_1.EmployeeModel.findById(req.body.sender);
            }
            else {
                sender = yield employee_model_1.EmployeeModel.findById(req.body.sender);
            }
            if (sender) {
                const chatRoom = yield chatroom_model_1.ChatRoomModel.findById(newMessage.chatRoom);
                let receivers;
                let fcmTokens;
                if (chatRoom) {
                    if (sentBy == message_model_1.UserRole.CUSTOMER) {
                        receivers = {
                            employee: chatRoom.employee,
                            manager: chatRoom.manager,
                        };
                        const employee = yield employee_model_1.EmployeeModel.findById(chatRoom.employee);
                        if (employee) {
                            fcmTokens = employee.fcmTokens;
                        }
                    }
                    else if (sentBy == message_model_1.UserRole.EMPLOYEE) {
                        receivers = { manager: chatRoom.manager };
                        const cust = yield customer_model_1.CustomerModel.findById(chatRoom.customer);
                        if (cust)
                            receiverName = cust.fullName;
                    }
                    else {
                        receivers = { customer: chatRoom.customer };
                        const customer = yield customer_model_1.CustomerModel.findById(chatRoom.customer);
                        if (customer) {
                            fcmTokens = customer.fcmTokens;
                        }
                    }
                    let titleAndBody = sentBy == message_model_1.UserRole.CUSTOMER
                        ? { title: sender.fullName, body: `Sent you a message` }
                        : sentBy == message_model_1.UserRole.EMPLOYEE
                            ? {
                                title: sender.fullName,
                                body: `wants to send message to ${receiverName}`,
                            }
                            : { title: "O2 Click", body: "You have a new message" };
                    let notificationDetails = Object.assign(Object.assign(Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: fcmTokens, data: {
                            featureId: chatRoom._id,
                            type: notification_1.NotificationType.MESSAGE,
                        }, featureId: chatRoom._id, notificationData: {} }, titleAndBody), { remarks: "" }), receivers), { thumbnail: "", avatar: sender.avatar, senderName: sender.fullName, notificationtype: notification_1.NotificationType.MESSAGE });
                    if (sentBy != message_model_1.UserRole.EMPLOYEE)
                        (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
            if (msg) {
                return res.status(200).send({
                    message: "Message sent successfully",
                    success: true,
                    workOrderId: workOrderId,
                    result: msg,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to send message",
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to send message",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send message",
            error: error,
        });
    }
});
exports.createNewMessage = createNewMessage;
function fetchSingleMessage(messageId) {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            let messages = yield message_model_1.MessageModel.aggregate([
                {
                    $match: {
                        _id: new mongodb_1.ObjectId(messageId),
                    },
                },
                {
                    $sort: { createdAt: 1 },
                },
                {
                    $lookup: {
                        from: "chatrooms",
                        localField: "chatRoom",
                        foreignField: "_id",
                        as: "chatRoom",
                    },
                },
                {
                    $unwind: {
                        path: "$chatRoom",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "employees",
                        localField: "sender",
                        foreignField: "_id",
                        as: "employee",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "customers",
                        localField: "sender",
                        foreignField: "_id",
                        as: "customer",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ]);
            if (messages.length == 0) {
                rej([]);
            }
            else {
                res(messages);
            }
        }));
    });
}
exports.fetchSingleMessage = fetchSingleMessage;
const fetchMessages = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { chatRoomId, userRole, longPulling, time, skip, limit } = req.body;
        let messages;
        if (longPulling)
            longPulling = JSON.parse(longPulling);
        let filters = { chatRoom: chatRoomId, isDeleted: false };
        if (userRole == message_model_1.UserRole.CUSTOMER)
            filters.isApproved = true;
        if (longPulling) {
            messages = yield message_model_1.MessageModel.find(Object.assign(Object.assign({}, filters), { createdAt: { $gt: time } })).sort({ createdAt: 1 });
        }
        else {
            messages = yield message_model_1.MessageModel.find(Object.assign({}, filters))
                .sort({ createdAt: -1 })
                .skip(Number(skip))
                .limit(Number(limit))
                .populate("customer", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            })
                .populate("employee", {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1,
            });
        }
        if (messages) {
            return res.status(200).send({
                message: "Messages fetched successfully",
                success: true,
                result: messages,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch messages",
            error: error,
        });
    }
});
exports.fetchMessages = fetchMessages;
const fetchMessageOfOrderChat = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { workOrderId } = req.params;
        let { user } = req.body;
        let messages;
        let chatRoom = yield chatroom_model_1.ChatRoomModel.findOne({ workOrder: workOrderId });
        if (chatRoom) {
            messages = yield message_model_1.MessageModel.aggregate([
                {
                    $match: {
                        chatRoom: chatRoom._id,
                    },
                },
                {
                    $sort: { createdAt: 1 },
                },
                {
                    $lookup: {
                        from: "employees",
                        localField: "sender",
                        foreignField: "_id",
                        as: "employee",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "customers",
                        localField: "sender",
                        foreignField: "_id",
                        as: "customer",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ]);
            for (let i = 0; i < messages.length; i++) {
                var element = messages[i];
                if (element.sender != user) {
                    if (element.isViewed == false) {
                        yield message_model_1.MessageModel.findByIdAndUpdate(element["_id"], {
                            isViewed: true,
                        });
                    }
                }
            }
            if (messages) {
                return res.status(200).send({
                    message: "Messages fetched successfully",
                    success: true,
                    result: messages,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to fetch messages",
                    result: [],
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages",
                result: [],
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            result: [],
            message: "Failed to fetch messages",
            error: error,
        });
    }
});
exports.fetchMessageOfOrderChat = fetchMessageOfOrderChat;
const fetchNewMessageCount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { workOrderId } = req.params;
        let messages;
        let chatRoom = yield chatroom_model_1.ChatRoomModel.findOne({ workOrder: workOrderId });
        if (chatRoom) {
            messages = yield message_model_1.MessageModel.aggregate([
                {
                    $match: {
                        chatRoom: chatRoom._id,
                        isViewed: false,
                        sentBy: { $nin: ["Admin", "MANAGER"] },
                    },
                },
                {
                    $sort: { createdAt: 1 },
                },
                {
                    $lookup: {
                        from: "employees",
                        localField: "sender",
                        foreignField: "_id",
                        as: "employee",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
                {
                    $lookup: {
                        from: "customers",
                        localField: "sender",
                        foreignField: "_id",
                        as: "customer",
                    },
                },
                {
                    $unwind: {
                        path: "$sender",
                        preserveNullAndEmptyArrays: true,
                    },
                },
            ]);
            if (messages) {
                return res.status(200).send({
                    message: "Messages fetched successfully",
                    success: true,
                    result: messages,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to fetch messages",
                    result: [],
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages",
                result: [],
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            result: [],
            message: "Failed to fetch messages",
            error: error,
        });
    }
});
exports.fetchNewMessageCount = fetchNewMessageCount;
const approveMessageStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { messageId } = req.body;
        let message = yield message_model_1.MessageModel.findByIdAndUpdate(messageId, { isApproved: true }, { new: true, runValidators: true });
        index.ioObject.sockets.emit("new-message", yield fetchSingleMessage(messageId));
        if (message) {
            const chatRoom = yield chatroom_model_1.ChatRoomModel.findById(message.chatRoom);
            if (chatRoom) {
                const customer = yield customer_model_1.CustomerModel.findById(chatRoom.customer);
                if (customer) {
                    const titleAndBody = {
                        title: "O2 Click",
                        body: "You have a new message",
                    };
                    let notificationDetails = Object.assign(Object.assign({ notification: titleAndBody, fcmTokens: customer.fcmTokens, data: {
                            featureId: chatRoom._id,
                            type: notification_1.NotificationType.MESSAGE,
                        }, featureId: chatRoom._id, notificationData: {} }, titleAndBody), { remarks: "", customer: customer._id, thumbnail: "", avatar: "", senderName: "O2 Click", notificationtype: notification_1.NotificationType.MESSAGE });
                    (0, notification_controller_1.sendPushNotification)(notificationDetails);
                    (0, notification_controller_1.createNotification)(notificationDetails);
                }
            }
            return res.status(200).send({
                message: "Message approved successfully",
                success: true,
                result: message,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                result: [],
                message: "Failed to approve message",
            });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            result: [],
            message: "Failed to approve message",
            error: error,
        });
    }
});
exports.approveMessageStatus = approveMessageStatus;
const editMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { messageId, text, type } = req.body;
        let content = {
            url: "",
            docName: "",
            type: type,
            text: text,
            thumbnail: "",
        };
        let messages = yield message_model_1.MessageModel.findByIdAndUpdate(messageId, { content: content }, { new: true, runValidators: true });
        index.ioObject.sockets.emit("new-message", yield fetchSingleMessage(messageId));
        return res.status(200).send({
            message: "Messages edited successfully",
            success: true,
            result: messages,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            result: [],
            message: "Failed to edit messages",
            error: error,
        });
    }
});
exports.editMessage = editMessage;
const deleteMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { messageId } = req.body;
        let messages = yield message_model_1.MessageModel.findByIdAndUpdate(messageId, { isDeleted: true, isActive: false }, { new: true, runValidators: true });
        index.ioObject.sockets.emit("new-message", yield fetchSingleMessage(messageId));
        return res.status(200).send({
            message: "Messages Deleted successfully",
            success: true,
            result: messages,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            result: [],
            message: "Failed to delete messages",
            error: error,
        });
    }
});
exports.deleteMessage = deleteMessage;
