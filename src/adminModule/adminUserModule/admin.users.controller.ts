import { Response, Request } from "express";
import {CustomerModel} from "../../appModule/customerModule/customer.model";
import { ServiceRequestModel } from "../../appModule/serviceModule/serviceRequest.model";

export const fetchAllUsers = async (req: Request, res: Response) => {
    try {

        const users = await CustomerModel.find().sort({ createdAt: 1 });

        if (users) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: users,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch users"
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

export const fetchUserEnrollService = async (req: Request, res: Response) => {

    try {
        const { id } = req.body
        const enrolledService = await ServiceRequestModel.find({ customer: id }).sort({ createdAt: 1 }).populate('service').populate('employee');
        if (enrolledService) {
            return res.status(200).send({
                message: "Fetched services successfully",
                success: true,
                result: enrolledService,
            });
        }
        else {
            return res.status(200).send({
                message: "No services found",
                success: true,
                result: enrolledService,
            });
        }
    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch the services",
            error: err,
        })
    }
}