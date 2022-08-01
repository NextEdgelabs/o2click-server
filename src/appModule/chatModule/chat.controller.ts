import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { MessageModel } from "./message.model";

export const createNewMessage = async (req: any, res: Response) => {
    try {

        req.body.content = JSON.parse(req.body.content);

        if (req.files != null) {

            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {

                    let S3Response: any;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;

                    await uploadToS3Bucket(fileName, fileData).then(async (data) => {
                        S3Response = data;
                    });

                    req.body.content[key] = S3Response!.Location;


                }
            }
        }

        req.body.isDelivered = true;

        const newMessage = await MessageModel.create({ ...req.body });

        if (newMessage) {
            const msg = await MessageModel.findById(newMessage._id)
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

export const fetchMessages = async (req: any, res: Response) => {
    try {

        let { chatRoomId, longPulling, time, skip, limit } = req.body;
        let messages;
        if (longPulling)
            longPulling = JSON.parse(longPulling);

        if (longPulling) {
            messages = await MessageModel.find({ chatRoom: chatRoomId, createdAt: { $gt: time } })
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

        } else {

            messages = await MessageModel.find({ chatRoom: chatRoomId })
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