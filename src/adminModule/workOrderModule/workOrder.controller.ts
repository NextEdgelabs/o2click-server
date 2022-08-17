import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";

import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";



export const fetchworkOrderWithId = async (req: Request, res: Response) => {
    try {
        const { workOrderId } = req.params;
        const workOrder = await WorkOrderModel.findOne({ _id: workOrderId }).populate('customer').populate('employee');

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

export const fetchNewRequest = async (req: Request, res: Response) => {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        } else {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }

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

export const fetchAssignedRequest = async (req: Request, res: Response) => {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        } else {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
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

export const fetchInprogressRequest = async (req: Request, res: Response) => {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        } else {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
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

export const fetchOverdueRequest = async (req: Request, res: Response) => {
    try {
        const { status, user, accessUserRole } = req.body;
        let workOrder;
        let currentDate = new Date();
        if (accessUserRole == 'Admin') {
            workOrder = await WorkOrderModel.find({
                employeeDueDate: {
                    $lt: currentDate
                }
            }).populate('customer');
        } else {
            workOrder = await WorkOrderModel.find({
                employeeDueDate: {
                    $lt: currentDate
                }, manager: user
            }).populate('customer');
        }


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

export const fetchCompletedRequest = async (req: Request, res: Response) => {
    try {
        let { status, user, accessUserRole } = req.body;
        let workOrder;
        if (accessUserRole == 'Admin') {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status }).populate('customer');
        } else {
            workOrder = await WorkOrderModel.find({ employeeServiceStatus: status, manager: user }).populate('customer');
        }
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

export const setFinalServiceStatus = async (req: Request, res: Response) => {
    try {
        const { status, service_Id } = req.body;
        const workOrder = await WorkOrderModel.findByIdAndUpdate(service_Id,
            { employeeServiceStatus: status, customerServiceStatus: status }, { new: true }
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

export const setCompletedResponse = async (req: any, res: Response) => {
    try {
        const { text, workOrderId } = req.body;
        console.log(req.body)
        req.body.documents = [];
        req.body.audioNotes = [];

        if (req.files != null) {

            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {

                    let S3Response: any;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;

                    await uploadToS3Bucket(fileName, fileData).then(async (data) => {
                        S3Response = data;
                    });

                    let extension = fileName.split(".")[fileName.split(".").length - 1];

                    if (extension == 'mp3') {
                        req.body.audioNotes.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });

                    } else {
                        req.body.documents.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });
                    }
                }
            }
        }
        let finalResponse = {
            text: text,
            documents: req.body.documents,
            audioNotes: req.body.audioNotes
        }
        const response = await WorkOrderModel.findByIdAndUpdate(workOrderId,
            { finalResponse: finalResponse }, { new: true }
        ).populate('customer');
        if (response) {
            return res.status(200).send({
                message: "Final response submitted successfully",
                success: true,
                result: response,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to submit final response"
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