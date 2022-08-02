import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { ServiceRequestModel, ServiceStatus, TransactionStatus } from "./serviceRequest.model";
import { rzp_instance } from "../../config";
import { initializeTransaction } from "../transactionModule/transaction.controller";
import { TransactionMedium, TransactionModel, TransactionType } from "../transactionModule/transaction.model";
import { ChatRoomModel } from "../chatModule/chatroom.model";
import { UserModel, UserRole } from "../user/User";

export const createServiceRequest = async (req: any, res: Response) => {
    try {
        const { dueDate, user } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        req.body.customer = user;
        req.body.customerDueDate = dueDate;
        req.body.employeeDueDate = dueDate;
        req.body.isUrgent = JSON.parse(req.body.isUrgent);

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

        var options = {
            amount: Math.round(req.body.amount * 100),
            currency: "INR",
            receipt: `O2 Click order`,
        };

        // razor pay
        let result = await rzp_instance.orders.create(options);
        req.body.rzpOrderId = result.id;
        // razor pay

        const newServiceRequest = await ServiceRequestModel.create({ ...req.body });

        if (newServiceRequest) {
            let service = await ServiceRequestModel.findById(newServiceRequest._id).populate("service");

            const newChatRoom = await ChatRoomModel.create({ customer: user });
            if (newChatRoom) {
                service = await ServiceRequestModel.findByIdAndUpdate(newServiceRequest._id, { chatRoomId: newChatRoom._id }, { new: true })
                    .populate("service");
            }


            const admin = await UserModel.findOne({ role: UserRole.MAINADMIN });

            const transaction = initializeTransaction(
                user,
                UserRole.CUSTOMER,
                admin?._id,
                newServiceRequest._id,
                req.body.rzpOrderId,
                TransactionType.DEBIT,
                TransactionMedium.WALLET,
                req.body.orderAmount,
            );
            if (service) {
                return res.status(200).send({
                    message: "Service request sent successfully",
                    success: true,
                    result: service,
                });

            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to send service request"
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to send service request"
            });
        }
    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send service request",
            error: error,
        });
    }
}




export const fetchServiceRequestsByUserId = async (req: Request, res: Response) => {
    try {

        const { type, userRole } = req.body;
        let serviceRequests;
        let serviceStatusFilter;

        if (type == 'Pending') {
            if (userRole == UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: ServiceStatus.PENDING };
            else
                serviceStatusFilter = { employeeServiceStatus: ServiceStatus.PENDING };
        } else if (type == 'Completed') {
            if (userRole == UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: ServiceStatus.COMPLETED };
            else
                serviceStatusFilter = { employeeServiceStatus: ServiceStatus.COMPLETED };
        } else if (type == 'Cancelled') {
            if (userRole == UserRole.CUSTOMER)
                serviceStatusFilter = { customerServiceStatus: ServiceStatus.CANCELLED };
            else
                serviceStatusFilter = { employeeServiceStatus: ServiceStatus.CANCELLED };
        } else {

        }

        serviceRequests = await ServiceRequestModel.find({ customer: req.body.user, transactionStatus: TransactionStatus.SUCCESS, ...serviceStatusFilter }).sort({ createdAt: -1 }).populate('service');

        if (serviceRequests) {
            return res.status(200).send({
                message: "Service requests fetched successfully",
                success: true,
                result: serviceRequests,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch service requests"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch service requests",
            error: error,
        });
    }
}

export const updateServiceRequestTransactionStatus = async (req: Request, res: Response) => {
    try {

        const { serviceRequestId, status } = req.body;

        const updatedServiceRequest = await ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { trasactionStatus: status });

        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Transaction status updated successfully",
                success: true,
                result: updatedServiceRequest,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to update transaction status"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update transaction status",
            error: error,
        });
    }
}

export const updateServiceRequestStatus = async (req: Request, res: Response) => {
    try {

        const { serviceRequestId, status, roleToUpdate } = req.body;

        let updatedServiceRequest;

        if (status == ServiceStatus.CANCELLED) {
            const existingServiceRequest = await ServiceRequestModel.findById(serviceRequestId).populate('service');
            if (existingServiceRequest) {
                let dateAfter24Hrs: Date = new Date(existingServiceRequest.createdAt.getTime() + (24 * 60 * 60 * 1000));

                let diff = (dateAfter24Hrs.getTime() - new Date().getTime()) / 1000;

                if (diff > 0) {
                    updatedServiceRequest = await ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { customerServiceStatus: status, employeeServiceStatus: status, cancelledOn: new Date() }, { new: true })
                        .populate('service');

                } else {
                    return res.status(200).send({
                        success: false,
                        message: "Cannot cancel service after 24 hours",
                        result: existingServiceRequest
                    });
                }
            }

        } else if (status == ServiceStatus.COMPLETED) {
            if (roleToUpdate == UserRole.EMPLOYEE)
                updatedServiceRequest = await ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { employeeServiceStatus: status, completedOn: new Date() }, { new: true })
                    .populate('service');
        }
        else {
            if (roleToUpdate == UserRole.EMPLOYEE)
                updatedServiceRequest = await ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { employeeServiceStatus: status }, { new: true })
                    .populate('service');
        }



        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Service status updated successfully",
                success: true,
                result: updatedServiceRequest,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service status"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update service status",
            error: error,
        });
    }
}

export const fetchServiceRequestsForEmployee = async (req: Request, res: Response) => {
    try {

        const { type } = req.body;
        let serviceRequests;
        if (type == 'Assigned') {
            serviceRequests = await ServiceRequestModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.PENDING })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Inprogress') {
            serviceRequests = await ServiceRequestModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.INPROGRESS })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Overdue') {
            serviceRequests = await ServiceRequestModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.STUCK })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Completed') {
            serviceRequests = await ServiceRequestModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.COMPLETED })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else {
            serviceRequests = await ServiceRequestModel.find({
                employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS,
                $or: [
                    { employeeServiceStatus: ServiceStatus.PENDING },
                    { employeeServiceStatus: ServiceStatus.INPROGRESS },
                    { employeeServiceStatus: ServiceStatus.STUCK },

                ]
            })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        }

        if (serviceRequests) {
            return res.status(200).send({
                message: "Service requests fetched successfully",
                success: true,
                result: serviceRequests,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch service requests"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch service requests",
            error: error,
        });
    }
}


export const submitFeedback = async (req: Request, res: Response) => {
    try {

        const { serviceRequestId, rating, feedback } = req.body;

        const updatedServiceRequest = await ServiceRequestModel.findByIdAndUpdate(serviceRequestId, { feedback: { "rating": rating, "feedback": feedback } }, { new: true })
            .populate('service');

        if (updatedServiceRequest) {
            return res.status(200).send({
                message: "Feedback submitted successfully",
                success: true,
                result: updatedServiceRequest,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to submit feedback"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to submit feedback",
            error: error,
        });
    }
}