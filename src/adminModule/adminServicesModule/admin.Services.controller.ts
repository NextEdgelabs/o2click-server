import { Response, Request } from "express";
import { ServiceModel } from "../../appModule/serviceModule/service.model";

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

export const AddServices = async (req: Request, res: Response) => {
    try {
        const {express, normal ,description, name } = req.body
        console.log(req.body)
        const price = {
            'normal': normal,
            'express': express
        }
        const newService = await ServiceModel.create({ ...req.body , price : price });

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

export const updateServices = async (req: Request, res: Response)=>{
    try {
        const { _id } = req.body;

        const updatedService = await ServiceModel.findByIdAndUpdate(_id, { $set: req.body }, { new: true });
        if (updatedService) {
            return res.status(200).send({
                message: "Service Updated successfully",
                success: true,
                result: updatedService,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service"
            });

        }

    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to update service",
            error: err,
        })
    }
}
