import { Response, Request } from "express";

import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";



export const fetchworkOrderWithId = async (req: Request, res: Response)=>{
    try {
        const { workOrderId } = req.params;
        const workOrder = await WorkOrderModel.findOne({ _id: workOrderId}).populate('customer').populate('employee');
       
        if (workOrder) {
            return res.status(200).send({
                message: "workorder fetched with id successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new workorder"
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

export const fetchNewRequest = async (req: Request, res: Response)=>{
    try {
        const { status } = req.body;
        const workOrder = await WorkOrderModel.find({ employeeServiceStatus: status}).populate('customer');
       
        if (workOrder) {
            return res.status(200).send({
                message: "New workorders fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new workorders"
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
        const workOrder = await WorkOrderModel.find({ employeeServiceStatus: status}).populate('customer');
       
        if (workOrder) {
            return res.status(200).send({
                message: "Assigned workorders fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch assigned workorders"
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
        const workOrder = await WorkOrderModel.find({ employeeServiceStatus: status}).populate('customer');
       
        if (workOrder) {
            return res.status(200).send({
                message: "Inprogress workorder fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch inprogress workorder"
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
        const workOrder = await WorkOrderModel.find({ employeeDueDate: {
            $lt: currentDate 
        }
        }).populate('customer');
       
        if (workOrder) {
            return res.status(200).send({
                message: "Overdue workorder fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch overdue workorder"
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
        const workOrder = await WorkOrderModel.find({ employeeServiceStatus: status}).populate('customer');
       
        if (workOrder) {
            return res.status(200).send({
                message: "Completed workorder fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch completed workorder"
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

export const setFinalServiceStatus = async (req: Request, res: Response)=>{
    try {
        const { status , service_Id } = req.body;
        const workOrder = await WorkOrderModel.findByIdAndUpdate(service_Id,
             { employeeServiceStatus: status, customerServiceStatus:status},{ new: true }
             ).populate('customer');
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