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
exports.fetchMessages = exports.createNewMessage = void 0;
const fileUpload_1 = require("../../utils/generic/fileUpload");
const message_model_1 = require("./message.model");
const createNewMessage = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        req.body.content = JSON.parse(req.body.content);
        if (req.files != null) {
            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(fileName, fileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    req.body.content[key] = S3Response.Location;
                }
            }
        }
        req.body.isDelivered = true;
        const newMessage = yield message_model_1.MessageModel.create(Object.assign({}, req.body));
        if (newMessage) {
            const msg = yield message_model_1.MessageModel.findById(newMessage._id)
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
            if (msg) {
                return res.status(200).send({
                    message: "Message sent successfully",
                    success: true,
                    result: msg,
                });
            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to send message"
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to send message"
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
const fetchMessages = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { chatRoomId, longPulling, time, skip, limit } = req.body;
        let messages;
        if (longPulling)
            longPulling = JSON.parse(longPulling);
        if (longPulling) {
            messages = yield message_model_1.MessageModel.find({ chatRoom: chatRoomId, createdAt: { $gt: time } })
                .sort({ createdAt: 1 })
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
        else {
            messages = yield message_model_1.MessageModel.find({ chatRoom: chatRoomId })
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
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch messages"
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
