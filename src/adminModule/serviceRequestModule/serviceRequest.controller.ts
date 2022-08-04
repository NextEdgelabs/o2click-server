import { Response, Request } from "express";

import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";

export const fetchAllRequest = async (req: Request, res: Response)=>{
    try {
        
        const workOrder = await WorkOrderModel.find({}).populate('customer');
       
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
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        })
    }
}