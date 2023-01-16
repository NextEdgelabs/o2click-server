import { Response, Request } from "express";
import { ObjectId } from "mongodb";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { CustomerModel } from "../customerModule/customer.model";
import { EmployeeModel } from "../employeeModule/employee.model";
import { NotificationType } from "../notificationModule/notification";
import { sendPushNotification, createNotification } from "../notificationModule/notification.controller";
import { WorkOrderModel } from "../serviceModule/work.order.model";
import { ChatRoom, ChatRoomModel } from "./chatroom.model";
import { MessageModel, UserRole } from "./message.model";
const index = require('../../index');

export const createNewMessage = async (req: any, res: Response) => {
    try {

        const { sentBy, } = req.body;
        const documents: any = [];
        const audios: any = [];
        let workOrderId;

        req.body.content = JSON.parse(req.body.content);
        if (req.body.isApproved) req.body.isApproved = JSON.parse(req.body.isApproved);

        if (req.body.chatRoom == null || req.body.chatRoom == undefined) {
            let chatRoomDetail = await ChatRoomModel.findOne({ workOrder: req.body.workOrderId });
            if (chatRoomDetail) {
                req.body.chatRoom = chatRoomDetail._id;
            }
        }

        if (req.body.accessUserRole == 'Admin' || req.body.accessUserRole == 'Manager') {
            req.body.isApproved = true;
        }

        if (req.files != null) {

            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {

                    let S3Response: any;
                    let fileName;
                    if (req.body.content.type == 'Audio') {
                        fileName = `audio_${new Date().getTime()}.wav`;

                    } else {
                        fileName = `${req.files[key].name}`;

                    }
                    let fileData = req.files[key].data;

                    await uploadToS3Bucket(fileName, fileData).then(async (data) => {
                        S3Response = data;
                    });

                    req.body.content[key] = S3Response!.Location;

                    if (!req.body.accessUserRole) {
                        if (req.body.content.type == 'Audio') {
                            audios.push({
                                name: fileName,
                                fileUrl: req.body.content[key],
                                date: new Date(),
                            });

                        } else {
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

        const newMessage = await MessageModel.create({ ...req.body });

        if (newMessage) {
            index.ioObject.sockets.emit('new-message', await fetchSingleMessage(newMessage._id));

            if (documents.length > 0 || audios.length > 0) {

                const updatedDocWorkOrder = await WorkOrderModel.findOneAndUpdate(
                    { chatRoomId: req.body.chatRoom },
                    { $push: { documents: documents, audioNotes: audios } },
                );

                if (updatedDocWorkOrder) {
                    workOrderId = updatedDocWorkOrder._id;
                }
            }

            const msg = await MessageModel.findById(newMessage._id);
            let sender;
            let receiverName = '';

            if (sentBy == UserRole.CUSTOMER) {
                sender = await CustomerModel.findById(req.body.sender);
            } else if (sentBy == UserRole.EMPLOYEE) {
                sender = await EmployeeModel.findById(req.body.sender);
            } else {
                sender = await EmployeeModel.findById(req.body.sender);
            }

            if (sender) {
                const chatRoom = await ChatRoomModel.findById(newMessage.chatRoom);
                let receivers;
                let fcmTokens;
                if (chatRoom) {
                    if (sentBy == UserRole.CUSTOMER) {
                        receivers = { employee: chatRoom.employee, manager: chatRoom.manager };
                        const employee = await EmployeeModel.findById(chatRoom.employee);
                        if (employee) {
                            fcmTokens = employee.fcmTokens;
                        }

                    } else if (sentBy == UserRole.EMPLOYEE) {
                        receivers = { manager: chatRoom.manager };
                        const cust = await CustomerModel.findById(chatRoom.customer);
                        if (cust) receiverName = cust.fullName;

                    } else {
                        receivers = { customer: chatRoom.customer };
                        const customer = await CustomerModel.findById(chatRoom.customer);
                        if (customer) {
                            fcmTokens = customer.fcmTokens;
                        }
                    }

                    let titleAndBody = sentBy == UserRole.CUSTOMER ? { title: sender.fullName, body: `Sent you a message` }
                        : sentBy == UserRole.EMPLOYEE ? { title: sender.fullName, body: `wants to send message to ${receiverName}` }
                            : { title: 'O2 Click', body: 'You have a new message' };

                    let notificationDetails = {
                        notification: titleAndBody,
                        fcmTokens: fcmTokens,
                        data: {
                            featureId: chatRoom._id,
                            type: NotificationType.MESSAGE,
                        },
                        featureId: chatRoom._id,
                        notificationData: {
                            // "customerName": customer.fullName,
                        },
                        ...titleAndBody,
                        remarks: "",
                        ...receivers,
                        thumbnail: "",
                        avatar: sender.avatar,
                        senderName: sender.fullName,
                        notificationtype: NotificationType.MESSAGE
                    };

                    if (sentBy != UserRole.EMPLOYEE)
                        sendPushNotification(notificationDetails);

                    createNotification(notificationDetails);

                }
            }

            if (msg) {
                return res.status(200).send({
                    message: "Message sent successfully",
                    success: true,
                    workOrderId: workOrderId,
                    result: msg,
                });

            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to send message"
                });
            }

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to send message"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send message",
            error: error,
        });
    }
}

// ** START ** Fetch Signle Message

export async function fetchSingleMessage(
    messageId: any,
) {
    return new Promise(async (res, rej) => {
        let messages = await MessageModel.aggregate([
            {
                "$match": {
                    _id: new ObjectId(messageId)
                }
            },
            {
                $sort: { createdAt: 1 }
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
                    preserveNullAndEmptyArrays: true
                }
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
                    preserveNullAndEmptyArrays: true
                }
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
                    preserveNullAndEmptyArrays: true
                }
            },
        ]);
        if (messages.length == 0) {
            rej([]);
        } else {
            res(messages);
        }
    });
}

export const fetchMessages = async (req: any, res: Response) => {
    try {

        let { chatRoomId, userRole, longPulling, time, skip, limit } = req.body;
        let messages;
        if (longPulling)
            longPulling = JSON.parse(longPulling);

        let filters: any = { chatRoom: chatRoomId, isDeleted: false };

        if (userRole == UserRole.CUSTOMER)
            filters.isApproved = true;

        if (longPulling) {
            messages = await MessageModel.find({ ...filters, createdAt: { $gt: time } })
                .sort({ createdAt: 1 });

        } else {

            messages = await MessageModel.find({ ...filters })
                .sort({ createdAt: -1 })
                .skip(Number(skip))
                .limit(Number(limit))
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                })
                .populate('employee', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        }



        if (messages) {

            return res.status(200).send({
                message: "Messages fetched successfully",
                success: true,
                result: messages,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages"
            });
        }


    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch messages",
            error: error,
        });
    }
}

export const fetchMessageOfOrderChat = async (req: any, res: Response) => {
    try {

        let { workOrderId } = req.params;
        let messages;

        let chatRoom = await ChatRoomModel.findOne({ workOrder: workOrderId });
        if (chatRoom) {


            messages = await MessageModel.aggregate([
                {
                    "$match": {
                        chatRoom: chatRoom._id,
                    }
                },
                {
                    $sort: { createdAt: 1 }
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
                        preserveNullAndEmptyArrays: true
                    }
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
                        preserveNullAndEmptyArrays: true
                    }
                },
            ]);
            if (messages) {
                return res.status(200).send({
                    message: "Messages fetched successfully",
                    success: true,
                    result: messages,
                });

            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to fetch messages",
                    result: []
                });
            }
        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages",
                result: []
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false, result: [],
            message: "Failed to fetch messages",
            error: error,
        });
    }
}

export const approveMessageStatus = async (req: any, res: Response) => {
    try {
        let { messageId } = req.body;
        let message = await MessageModel.findByIdAndUpdate(messageId, { isApproved: true }, { new: true, runValidators: true });
        index.ioObject.sockets.emit('new-message', await fetchSingleMessage(messageId));
        if (message) {

            const chatRoom = await ChatRoomModel.findById(message.chatRoom);

            if (chatRoom) {

                const customer = await CustomerModel.findById(chatRoom.customer);

                if (customer) {
                    const titleAndBody = { title: 'O2 Click', body: 'You have a new message' };

                    let notificationDetails = {
                        notification: titleAndBody,
                        fcmTokens: customer.fcmTokens,
                        data: {
                            featureId: chatRoom._id,
                            type: NotificationType.MESSAGE,
                        },
                        featureId: chatRoom._id,
                        notificationData: {},
                        ...titleAndBody,
                        remarks: "",
                        customer: customer._id,
                        thumbnail: "",
                        avatar: '',
                        senderName: 'O2 Click',
                        notificationtype: NotificationType.MESSAGE
                    };

                    sendPushNotification(notificationDetails);
                    createNotification(notificationDetails);
                }
            }

            return res.status(200).send({
                message: "Message approved successfully",
                success: true,
                result: message,
            });

        } else {
            return res.status(200).send({
                success: false, result: [],
                message: "Failed to approve message"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false, result: [],
            message: "Failed to approve message",
            error: error,
        });
    }
}

export const editMessage = async (req: any, res: Response) => {
    try {
        let { messageId, text, type } = req.body;
        let content = {
            url: '',
            docName: '',
            type: type,
            text: text,
            thumbnail: '',
        };
        let messages = await MessageModel.findByIdAndUpdate(messageId, { content: content }, { new: true, runValidators: true });
        index.ioObject.sockets.emit('new-message', await fetchSingleMessage(messageId));
        return res.status(200).send({
            message: "Messages edited successfully",
            success: true,
            result: messages,
        });
    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false, result: [],
            message: "Failed to edit messages",
            error: error,
        });
    }
}
export const deleteMessage = async (req: any, res: Response) => {
    try {
        let { messageId } = req.body;
        let messages = await MessageModel.findByIdAndUpdate(messageId, { isDeleted: true, isActive: false }, { new: true, runValidators: true });
        index.ioObject.sockets.emit('new-message', await fetchSingleMessage(messageId));
        return res.status(200).send({
            message: "Messages Deleted successfully",
            success: true,
            result: messages,
        });
    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false, result: [],
            message: "Failed to delete messages",
            error: error,
        });
    }
}