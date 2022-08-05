import { Response, Request } from "express";

import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";

export const fetchNewRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        const workOrder = await WorkOrderModel.find({ customerServiceStatus: status}).populate('customer');
       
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

export const fetchAssignedRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        const workOrder = await WorkOrderModel.find({ customerServiceStatus: status}).populate('customer');
       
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

export const fetchInprogressRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        const workOrder = await WorkOrderModel.find({ customerServiceStatus: status}).populate('customer');
       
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
export const fetchOverdueRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        let currentDate = new Date();
        console.log(currentDate);
        const workOrder = await WorkOrderModel.find({ customerDueDate: {
            $lt: currentDate 
        }
        }).populate('customer');
       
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

export const fetchCompletedRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        const workOrder = await WorkOrderModel.find({ customerServiceStatus: status}).populate('customer');
       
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