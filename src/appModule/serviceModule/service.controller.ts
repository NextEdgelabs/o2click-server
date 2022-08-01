import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { ServiceModel } from "./service.model";
import { ServiceRequestModel, ServiceStatus, TransactionStatus } from "./serviceRequest.model";
import { rzp_instance } from "../../config";
import { initializeTransaction } from "../transactionModule/transaction.controller";
import { TransactionMedium, TransactionModel, TransactionType } from "../transactionModule/transaction.model";
import { ChatRoomModel } from "../chatModule/chatroom.model";
import { UserModel, UserRole } from "../user/User";

export const createService = async (req: Request, res: Response) => {
    try {

        const newService = await ServiceModel.create({ ...req.body });

        if (newService) {
            return res.status(200).send({
                message: "Service created successfully",
                success: true,
                result: newService,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to create the service"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to create the service",
            error: error,
        });
    }
}

export const fetchAllServices = async (req: Request, res: Response) => {
    try {

        const services = await ServiceModel.find().sort({ createdAt: 1 });

        if (services) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: services,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch services"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch services",
            error: error,
        });
    }
}
