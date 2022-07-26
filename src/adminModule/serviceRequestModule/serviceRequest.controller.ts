import { Response, Request } from "express";

import { ServiceRequestModel } from "../../appModule/serviceModule/serviceRequest.model";

export const fetchAllRequest = async (req: Request, res: Response)=>{
    try {
        
        const workOrder = await ServiceRequestModel.find({}).populate('user');
        console.log(workOrder)
        if (workOrder) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch services"
            });
        }


    } catch (err) {
        return res.status(200).send({
            success: false,
            message: "Failed to fetch service requests",
            error: err,
        })
    }
}