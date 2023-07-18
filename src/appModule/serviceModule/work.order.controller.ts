import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { WorkOrderModel, ServiceStatus, TransactionStatus } from "./work.order.model";
import { rzp_instance } from "../../config";
import { initializeTransaction } from "../transactionModule/transaction.controller";
import { TransactionFor, TransactionMedium, TransactionModel, TransactionType, TransactionStatus as TTS } from "../transactionModule/transaction.model";
import { ChatRoomModel } from "../chatModule/chatroom.model";
import { UserModel } from "../user/User";
import { EmployeeModel, EmployeeType } from "../employeeModule/employee.model";
import { UserRole } from "../chatModule/message.model";
import { AppConfigModel } from "../appGeneralInfo/model/appConfig.model";
import { CustomerModel } from "../customerModule/customer.model";
import axios from "axios";
import { HolidayModel } from "../holidayModule/holiday.model";
import { ObjectId } from "mongodb";
import { NotificationType } from "../notificationModule/notification";
import { sendPushNotification, createNotification } from "../notificationModule/notification.controller";

export const createWorkOrder = async (req: any, res: Response) => {
    try {
        const { user, service, totalAmount, walletAmount, cashAmount } = req.body;
        let { dueDate } = req.body;
        req.body.documents = [];
        req.body.audioNotes = [];
        req.body.customer = user;
        // req.body.customerDueDate = dueDate;
        // req.body.employeeDueDate = dueDate;
        req.body.price = JSON.parse(req.body.price);
        req.body.address = JSON.parse(req.body.address);

        req.body.isUrgent = JSON.parse(req.body.isUrgent);

        req.body.cashbackAmount = Number(req.body.cashbackAmount);
        req.body.cashbackGiven = JSON.parse(req.body.cashbackGiven);
        req.body.wasInstantCashback = JSON.parse(req.body.wasInstantCashback);

        dueDate = new Date(dueDate);

        const holidays = await HolidayModel.find({
            date: { $gte: new Date(), $lte: dueDate }
        });

        if (holidays) {
            dueDate.setDate(dueDate.getDate() + holidays.length);
            req.body.customerDueDate = dueDate;
            req.body.employeeDueDate = dueDate;
        }

        let updatedWalletCustomer;

        if (walletAmount > 0) {
            const customer = await CustomerModel.findById(user);
            if (!customer || customer.walletBalance < walletAmount) {
                return res.status(200).send({
                    success: false,
                    message: "Insufficient wallet balance"
                });
            }
        }

        const defaultCutPercent = 10;
        const config = await AppConfigModel.findOne({ type: "EmployeeCut" });
        if (config) {
            if (config.value.isPercent) {
                req.body.employeeCut = (config.value.cut * totalAmount) / 100;

            } else {
                req.body.employeeCut = config.value.cut;
            }

        } else {
            req.body.employeeCut = (defaultCutPercent * totalAmount) / 100;
        }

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
                            name: req.files[key].name,
                            fileUrl: S3Response!.Location,
                            date: new Date(),
                        });

                    } else {
                        req.body.documents.push({
                            name: req.files[key].name,
                            fileUrl: S3Response!.Location,
                            date: new Date(),
                        });
                    }
                }
            }
        }

        // Assign manager START
        const managers = await EmployeeModel.find({
            employeeType: EmployeeType.MANAGER,
            service: { $in: [service] },
            isActive: true,
            isDeleted: false,
        });

        if (managers) {
            if (managers.length == 1) {
                req.body.manager = managers[0]._id;

            } else if (managers.length > 1) {
                let ordersAssignedCount = [];

                for (let i = 0; i < managers.length; i++) {

                    const ordersCount = await WorkOrderModel.find({
                        manager: managers[i]._id,
                        transactionStatus: TransactionStatus.SUCCESS
                    }).countDocuments();

                    ordersAssignedCount.push(ordersCount);
                }

                const minCount = Math.min(...ordersAssignedCount);
                const index = ordersAssignedCount.indexOf(minCount);
                req.body.manager = managers[index]._id;

            }

            if (req.body.manager) {
                await EmployeeModel.findByIdAndUpdate(req.body.manager, { $inc: { assignedCount: 1 } });
            }

        } else {
            const admin = await EmployeeModel.findOne({ employeeType: EmployeeType.ADMIN })
            if (admin) {
                req.body.manager = admin._id;
            }
        }
        // Assign manager END

        // razor pay
        if (cashAmount > 0) {
            var options = {
                amount: Math.round(cashAmount * 100),
                currency: "INR",
                receipt: `O2 Click order`,
            };

            let result = await rzp_instance.orders.create(options);
            req.body.rzpOrderId = [result.id];
            // razor pay

        } else if (walletAmount > 0 && cashAmount <= 0) {
            updatedWalletCustomer = await CustomerModel.findByIdAndUpdate(user, {
                $inc: { walletBalance: -walletAmount }
            }, { new: true });
            if (updatedWalletCustomer) {
                req.body.transactionStatus = TransactionStatus.SUCCESS;
            }
        }
        // transactionStatus
        const newWorkOrder = await WorkOrderModel.create({ ...req.body });

        if (newWorkOrder) {
            let workOrder = await WorkOrderModel.findById(newWorkOrder._id).populate("service");

            const newChatRoom = await ChatRoomModel.create({ customer: user, manager: req.body.manager, workOrder: newWorkOrder._id });
            if (newChatRoom) {
                workOrder = await WorkOrderModel.findByIdAndUpdate(newWorkOrder._id, {
                    chatRoomId: newChatRoom._id
                }, { new: true })
                    .populate("service");
            }

            if (updatedWalletCustomer || cashAmount > 0) {
                const transaction = await initializeTransaction({
                    customer: user,
                    workOrder: newWorkOrder._id,
                    razorPayId: (req.body.rzpOrderId != null &&
                        req.body.rzpOrderId != undefined &&
                        req.body.rzpOrderId.length > 0)
                        ? req.body.rzpOrderId[0]
                        : null,
                    service: newWorkOrder.service,
                    transactionStatus: cashAmount > 0 ? TTS.PENDING : TTS.SUCCESS,
                    transactionType: TransactionType.DEBIT,
                    transactionMedium:
                        (walletAmount > 0 && cashAmount > 0) ? TransactionMedium.HYBRID
                            : cashAmount > 0 ? TransactionMedium.CASH
                                : TransactionMedium.WALLET,
                    transactionFor: TransactionFor.WORKORDER,
                    cashAmount: Number(cashAmount),
                    walletAmount: Number(walletAmount),
                    totalAmount: Number(totalAmount),
                });
            }


            if (workOrder) {
                return res.status(200).send({
                    message: "Service request sent successfully",
                    success: true,
                    result: workOrder,
                });

            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to place service request order"
                });
            }
        }

        else {
            return res.status(200).send({
                success: false,
                message: "Failed to place service request order"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to place service request order",
            error: error,
        });
    }
}




export const fetchWorkOrdersByUserId = async (req: Request, res: Response) => {
    try {

        const { type, skip, limit }: any = req.query;
        const { user } = req.body;

        const transactionFilters = [
            { transactionStatus: TransactionStatus.SUCCESS },
            { transactionStatus: TransactionStatus.REFUNDINITIATED },
            { transactionStatus: TransactionStatus.REFUNDPROCESSING },
            { transactionStatus: TransactionStatus.REFUNDCOMPLETED },
        ];

        let workOrders;
        let filters: any = { customer: user };

        if (type == '') {
            filters.$or = transactionFilters;

        } else if (type == 'Pending') {
            filters.$and = [
                { $or: transactionFilters },
                {
                    $or: [
                        { customerServiceStatus: ServiceStatus.PENDING },
                        { customerServiceStatus: ServiceStatus.ASSIGNED },
                        { customerServiceStatus: ServiceStatus.STUCK },
                        { customerServiceStatus: ServiceStatus.INPROGRESS }
                    ]
                }
            ];

        } else {
            filters.customerServiceStatus = type;
            filters.$or = transactionFilters;
        }

        workOrders = await WorkOrderModel.find(filters)
            .skip(parseInt(skip))
            .limit(parseInt(limit))
            .sort({ createdAt: -1 })
            .populate('service');

        if (workOrders) {
            return res.status(200).send({
                message: "Service requests fetched successfully",
                success: true,
                result: workOrders,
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

export const fetchChatRoomById = async (req: Request, res: Response) => {
    try {

        const { chatRoomId } = req.body;

        const chatRoom = await ChatRoomModel.findById(chatRoomId);

        if (chatRoom) {
            return res.status(200).send({
                message: "Chat room fecthed successfully",
                success: true,
                result: chatRoom,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch chat room"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch chat room",
            error: error,
        });
    }
}

export const updateWorkOrderTransactionStatus = async (req: Request, res: Response) => {
    try {

        const { workOrderId, status, convertToExpressTransactionStatus } = req.body;
        let updatedWorkOrder;

        if (convertToExpressTransactionStatus != '') {
            updatedWorkOrder = await WorkOrderModel.findByIdAndUpdate(workOrderId, { convertToExpressTransactionStatus: convertToExpressTransactionStatus });

        } else {
            updatedWorkOrder = await WorkOrderModel.findByIdAndUpdate(workOrderId, { transactionStatus: status });
        }

        if (updatedWorkOrder) {
            return res.status(200).send({
                message: "Transaction status updated successfully",
                success: true,
                result: updatedWorkOrder,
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


async function autoRefund(amount: any, paymentId: any) {
    return new Promise(async (res, rej) => {
        let URL = `https://${process.env.RAZOR_PAY_KEY_ID}:${process.env.RAZOR_PAY_KEY_SECRET}@api.razorpay.com/v1/payments/${paymentId}/refund`;

        axios({
            method: "post",
            url: URL,
            data: {
                amount: amount * 100,
                speed: "normal",
            },
        })
            .then(function (response: any) {
                res(true);
            })
            .catch(function (error: any) {
                res(false);
            });
    });
}

export const fetchSingleWorkOrderById = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.body;

        const workOrder = await WorkOrderModel.findById(orderId)
            .populate("service")
            .populate('customer', {
                _id: 1,
                fullName: 1,
                avatar: 1,
                phone: 1
            });

        if (workOrder) {
            return res.status(200).send({
                message: "Work order fetched successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch work order",
            });
        }

    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to fetch work order",
        });
    }
};

export const updateWorkOrderStatus = async (req: Request, res: Response) => {

    try {
        const { workOrderId, status, roleToUpdate } = req.body;


        let updatedServiceRequest;

        if (status == ServiceStatus.CANCELLED) {

            const order = await WorkOrderModel.findById(workOrderId);
            if (order && (order.customerServiceStatus == ServiceStatus.COMPLETED || order.customerServiceStatus == ServiceStatus.CANCELLED)) {
                return res.status(200).send({
                    success: false,
                    completed: true,
                    message: order.customerServiceStatus == ServiceStatus.COMPLETED
                        ? "Order is completed, cannot cancel now"
                        : order.customerServiceStatus == ServiceStatus.CANCELLED
                            ? "Order is already cancelled"
                            : "Failed to update order"
                });
            }

            const cancelledDate = new Date();
            let toUpdateData: any = {
                customerServiceStatus: status,
                employeeServiceStatus: status,
                cancelledOn: cancelledDate,
            };

            const existingServiceRequest = await WorkOrderModel.findById(workOrderId)
                .populate({ path: 'transactionId', model: TransactionModel })
                .populate('service');

            if (!existingServiceRequest) {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update service status"
                });
            }

            const chargesConfig = await AppConfigModel.findOne({ type: 'CancellationCharges' });

            if (!chargesConfig) {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update service status"
                });
            }

            // new cancellation code

            let charges = existingServiceRequest.isUrgent ?
                chargesConfig.value['expressCancellationCharges']
                : chargesConfig.value['normalCancellationCharges'];

            const timeDiffInHours = (cancelledDate.getTime() - existingServiceRequest.createdAt.getTime()) / 1000 / 60 / 60;
            let applicableCharge;

            for (let i = 0; i < charges.length; i++) {
                const ch: any = charges.filter((c: any) => c['position'] === (i + 1))[0];
                const nextChargeNotAvailable: any = (charges.filter((c: any) => c['position'] === (i + 2))).length == 0;

                if ((timeDiffInHours > ch['startHour'] && timeDiffInHours <= ch['endHour']) || (nextChargeNotAvailable && !applicableCharge)) {
                    applicableCharge = charges[i];
                }
            }

            if (applicableCharge['refundPercent'] > 0) {
                const refundData: any = {};
                refundData['refundCash'] = (applicableCharge['refundPercent'] / 100) * existingServiceRequest.cashAmount;
                refundData['refundWallet'] = (applicableCharge['refundPercent'] / 100) * existingServiceRequest.walletAmount;
                refundData['refundPercent'] = applicableCharge['refundPercent'];

                toUpdateData.refundData = refundData;

                if (refundData['refundCash'] == 0 && refundData['refundWallet'] > 0) {

                    const updatedWalletUser = await CustomerModel.findByIdAndUpdate(existingServiceRequest.customer, {
                        $inc: { walletBalance: refundData['refundWallet'] }
                    });

                    if (updatedWalletUser) {
                        await initializeTransaction({
                            customer: existingServiceRequest.customer,
                            workOrder: existingServiceRequest._id,
                            service: existingServiceRequest.service,
                            transactionStatus: TTS.SUCCESS,
                            transactionType: TransactionType.CREDIT,
                            transactionMedium: TransactionMedium.WALLET,
                            transactionFor: TransactionFor.REFUND,
                            cashAmount: refundData['refundCash'],
                            walletAmount: refundData['refundWallet'],
                            totalAmount: refundData['refundCash'] + refundData['refundWallet'],
                            paidSuccesOn: new Date(),
                        });

                        toUpdateData.refundedOn = new Date();
                        toUpdateData.transactionStatus = TransactionStatus.REFUNDCOMPLETED;
                    }


                } else if (refundData['refundCash'] > 0) {
                    const transaction: any = existingServiceRequest.transactionId;
                    const response = await autoRefund(refundData['refundCash'], transaction['rzpPaymentId']);

                    if (!response) {
                        return res.status(200).send({
                            success: false,
                            message: "Failed to cancel service request. Please try again later."
                        });
                    }

                    toUpdateData.transactionStatus = TransactionStatus.REFUNDINITIATED;
                }
            }
            // new cancellation code

            updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(workOrderId, toUpdateData, { new: true })
                .populate('service');

            if (updatedServiceRequest && updatedServiceRequest.employee) {

                let receivers: any = {};
                let fcmTokens: any = [];
                const service: any = updatedServiceRequest.service;
                const customer = await CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
                const employee = await EmployeeModel.findById(updatedServiceRequest.employee, { fcmTokens: 1 });

                if (updatedServiceRequest.employee || updatedServiceRequest.manager) {

                    if (updatedServiceRequest.manager) {
                        receivers.manager = updatedServiceRequest.manager;
                    }
                    if (updatedServiceRequest.employee) {
                        receivers.employee = updatedServiceRequest.employee;
                    }

                    if (employee) fcmTokens = employee.fcmTokens;


                    const titleAndBody = { title: `${service.name} service cancelled`, body: `${customer ? customer!.fullName : 'Customer'} has cancelled the service order` };

                    let notificationDetails = {
                        notification: titleAndBody,
                        fcmTokens: fcmTokens,
                        data: {
                            featureId: updatedServiceRequest._id,
                            type: NotificationType.ORDER,
                        },
                        featureId: updatedServiceRequest._id,
                        notificationData: {
                            // "customerName": customer.fullName,
                        },
                        ...titleAndBody,
                        remarks: "",
                        ...receivers,
                        thumbnail: "",
                        avatar: '',
                        senderName: 'O2 Click',
                        notificationtype: NotificationType.ORDER
                    };

                    if (fcmTokens.length > 0) sendPushNotification(notificationDetails);
                    createNotification(notificationDetails);
                }
            }

            if (updatedServiceRequest && updatedServiceRequest.customer) {

                let receivers: any = {};
                
                const service: any = updatedServiceRequest.service;
                const customer = await CustomerModel.findById(updatedServiceRequest.customer, { fullName: 1 });
    
                if (updatedServiceRequest.manager) {

                    if (updatedServiceRequest.manager) {
                        receivers.manager = updatedServiceRequest.manager;
                    }
                   

                    const titleAndBody = { title: `${service.name} service cancelled`, body: `${customer ? customer!.fullName : 'Customer'} has cancelled the service order` };

                    let notificationDetails = {
                        notification: titleAndBody,
                        // fcmTokens: fcmTokens,
                        data: {
                            featureId: updatedServiceRequest._id,
                            type: NotificationType.ORDER,
                        },
                        featureId: updatedServiceRequest._id,
                        notificationData: {
                            // "customerName": customer.fullName,
                        },
                        ...titleAndBody,
                        remarks: "",
                        ...receivers,
                        thumbnail: "",
                        avatar: '',
                        senderName: 'O2 Click',
                        notificationtype: NotificationType.ORDER
                    };

                    // if (fcmTokens.length > 0) sendPushNotification(notificationDetails);
                    createNotification(notificationDetails);
                }else{
                    const titleAndBody = { title: `${service.name} service cancelled`, body: `${customer ? customer!.fullName : 'Customer'} has cancelled the service order` };

                    let notificationDetails = {
                        notification: titleAndBody,
                        data: {
                            featureId: updatedServiceRequest._id,
                            type: NotificationType.ORDER,
                        },
                        featureId: updatedServiceRequest._id,
                        notificationData: {
                        },
                        ...titleAndBody,
                        remarks: "",
                        // ...receivers,
                        thumbnail: "",
                        avatar: '',
                        senderName: 'O2 Click',
                        notificationtype: NotificationType.ORDER
                    };

            
                    createNotification(notificationDetails);
                }
            }

        } else if (status == ServiceStatus.COMPLETED) {
            if (roleToUpdate == UserRole.EMPLOYEE)
                updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status, completedOn: new Date() }, { new: true })
                    .populate('service');

        } else {
            if (roleToUpdate == UserRole.EMPLOYEE) {
                if (status == ServiceStatus.STUCK) {
                    updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status, stuckReason: req.body.stuckReason }, { new: true })
                        .populate('service');

                } else {
                    updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(workOrderId, { employeeServiceStatus: status }, { new: true })
                        .populate('service');
                }

            }

        }

        if (updatedServiceRequest) {

            if (roleToUpdate == UserRole.EMPLOYEE && updatedServiceRequest.manager) {

                const titleAndBody = {
                    title: `Status changed to ${status} by employee`,
                    body: `Click to check now`,
                };

                let notificationDetails = {
                    notification: titleAndBody,

                    data: {
                        featureId: updatedServiceRequest._id,
                        type: NotificationType.ORDER,
                    },
                    featureId: updatedServiceRequest._id,
                    notificationData: {
                        // "employeeName": employee.fullName,
                    },
                    ...titleAndBody,
                    remarks: "",
                    manager: updatedServiceRequest.manager,
                    thumbnail: "",
                    avatar: "",
                    senderName: "O2 Click",
                    notificationtype: NotificationType.ORDER,
                };

                createNotification(notificationDetails);
            }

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

export const fetchWorkOrdersForEmployee = async (req: Request, res: Response) => {
    try {

        const { type } = req.body;
        let serviceRequests;

        if (type == 'Assigned') {
            serviceRequests = await WorkOrderModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.ASSIGNED })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Inprogress') {
            serviceRequests = await WorkOrderModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.INPROGRESS })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Overdue') {
            serviceRequests = await WorkOrderModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.STUCK })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Completed') {
            serviceRequests = await WorkOrderModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: ServiceStatus.COMPLETED })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else if (type == 'Urgent') {
            serviceRequests = await WorkOrderModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, employeeServiceStatus: { $ne: ServiceStatus.COMPLETED }, isUrgent: true })
                .sort({ createdAt: -1 })
                .populate('service')
                .populate('customer', {
                    _id: 1,
                    fullName: 1,
                    avatar: 1,
                    phone: 1
                });
        } else {
            serviceRequests = await WorkOrderModel.find({
                employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS,
                $or: [
                    { employeeServiceStatus: ServiceStatus.ASSIGNED },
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

        const { workOrderId, rating, feedback } = req.body;

        const updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(workOrderId, { feedback: { "rating": rating, "feedback": feedback } }, { new: true })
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


export const checkEligibiltyForInstantCashbackDiscount = async (req: Request, res: Response) => {
    try {

        const { user, totalAmount } = req.body;

        const today = new Date();
        let startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
        let endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);

        const previousOrders = await WorkOrderModel.find({
            customer: user,
            createdAt: { $gt: startDate, $lt: endDate },
            // cashbackGiven: true,
            customerServiceStatus: ServiceStatus.COMPLETED
        }).sort({ createdAt: -1 });


        if (previousOrders) {

            let discountedAmount = 0;

            const cashbackConfig = await AppConfigModel.findOne({ type: "Cashback" });
            if (cashbackConfig && previousOrders.length >= (cashbackConfig.value["orderCount"])) {
                const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
                discountedAmount = isPercent ?
                    ((cashbackConfig.value["amountPerOrder"]["value"] * totalAmount) / 100)
                    : cashbackConfig.value["amountPerOrder"]["value"];
            }

            return res.status(200).send({
                message: "Checked successfully",
                success: true,
                isEligible: (cashbackConfig && previousOrders.length >= (cashbackConfig.value["orderCount"])),
                discountedAmount: discountedAmount
            });

        } else {
            return res.status(200).send({
                success: false,
                isEligible: false,
                message: "Failed to check eligibility"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            isEligible: false,
            message: "Failed to check eligibility",
            error: error,
        });
    }
}


export const getCancellationEligibility = async (req: Request, res: Response) => {

    try {

        const { orderId } = req.query;

        const cancelledDate = new Date();

        const existingServiceRequest = await WorkOrderModel.findById(orderId)

        if (!existingServiceRequest) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility"
            });
        }

        const chargesConfig = await AppConfigModel.findOne({ type: 'CancellationCharges' });

        if (!chargesConfig) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility"
            });
        }

        // new cancellation code

        let charges = existingServiceRequest.isUrgent ?
            chargesConfig.value['expressCancellationCharges']
            : chargesConfig.value['normalCancellationCharges'];

        const timeDiffInHours = (cancelledDate.getTime() - existingServiceRequest.createdAt.getTime()) / 1000 / 60 / 60;
        let applicableCharge;

        for (let i = 0; i < charges.length; i++) {
            const ch: any = charges.filter((c: any) => c['position'] === (i + 1))[0];
            const nextChargeNotAvailable: any = (charges.filter((c: any) => c['position'] === (i + 2))).length == 0;

            if ((timeDiffInHours > ch['startHour'] && timeDiffInHours <= ch['endHour']) || (nextChargeNotAvailable && !applicableCharge)) {
                applicableCharge = charges[i];
            }
        }

        if (!applicableCharge) {
            return res.status(200).send({
                success: false,
                message: "Failed to check refund eligibility"
            });
        }

        return res.status(200).send({
            success: true,
            charges: chargesConfig,
            result: applicableCharge,
            message: "Refund eligibility checked successfully"
        });



    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            isEligible: false,
            message: "Failed to check eligibility",
            error: error,
        });
    }
}


export const convertToExpress = async (req: Request, res: Response) => {

    try {
        const { customerId, workOrderId, walletAmount, cashAmount } = req.body;
        let transactionStatus = TransactionStatus.PENDING;
        let rzpOrderId;

        let updatedWalletCustomer;

        const order = await WorkOrderModel.findById(workOrderId);
        if (order && order.customerServiceStatus == ServiceStatus.COMPLETED) {
            return res.status(200).send({
                success: false,
                completed: true,
                message: "Order is already completed"
            });
        }

        if (walletAmount > 0) {
            const customer = await CustomerModel.findById(customerId);
            if (!customer || customer.walletBalance < walletAmount) {
                return res.status(200).send({
                    success: false,
                    message: "Insufficient wallet balance"
                });
            }
        }

        if (cashAmount > 0) {
            var options = {
                amount: Math.round(cashAmount * 100),
                currency: "INR",
                receipt: `O2 Click order`,
            };

            let result = await rzp_instance.orders.create(options);
            rzpOrderId = result.id;

        } else if (walletAmount > 0 && cashAmount <= 0) {
            updatedWalletCustomer = await CustomerModel.findByIdAndUpdate(customerId, {
                $inc: { walletBalance: -walletAmount }
            }, { new: true });

            if (updatedWalletCustomer) {
                transactionStatus = TransactionStatus.SUCCESS;
            }
        }

        let updateDateQuery: any = {};

        if (transactionStatus == TransactionStatus.SUCCESS) {
            let newDueDate = new Date();
            newDueDate = new Date(newDueDate.setDate(newDueDate.getDate() + 1));

            updateDateQuery = {
                customerDueDate: newDueDate,
                employeeDueDate: newDueDate,
            };
        }

        const workOrder = await WorkOrderModel.findByIdAndUpdate(workOrderId, {
            conversionTotalAmount: walletAmount + cashAmount,
            conversionWalletAmount: walletAmount,
            conversionCashAmount: cashAmount,
            convertToExpressTransactionStatus: transactionStatus,
            $push: { rzpOrderId: rzpOrderId },
            ...updateDateQuery,
            isUrgent: transactionStatus == TransactionStatus.SUCCESS,
        });

        if (!workOrder) {
            return res.status(200).send({
                success: false,
                message: "Failed to convert to express",
            });
        }

        if (updatedWalletCustomer || cashAmount > 0) {
            const transaction = await initializeTransaction({
                customer: customerId,
                workOrder: workOrder._id,
                razorPayId: rzpOrderId,
                service: workOrder.service,
                transactionStatus: cashAmount > 0 ? TTS.PENDING : TTS.SUCCESS,
                transactionType: TransactionType.DEBIT,
                transactionMedium:
                    (walletAmount > 0 && cashAmount > 0) ? TransactionMedium.HYBRID
                        : cashAmount > 0 ? TransactionMedium.CASH
                            : TransactionMedium.WALLET,
                transactionFor: TransactionFor.WORKORDER,
                cashAmount: cashAmount,
                walletAmount: walletAmount,
                totalAmount: walletAmount + cashAmount,
            });

            if (transaction && transactionStatus == TransactionStatus.SUCCESS) {

                let fcmTokens: any = [];
                let receivers: any = {};
                let employee;

                if (workOrder.manager) {
                    receivers.manager = workOrder.manager;
                }
                if (workOrder.employee) {
                    receivers.employee = workOrder.employee;

                    employee = await EmployeeModel.findById(workOrder.employee);
                    if (employee) {
                        fcmTokens = employee.fcmTokens;
                    }
                }


                const titleAndBody = { title: `Service request converted to express`, body: `Tap to view` };

                let notificationDetails = {
                    notification: titleAndBody,
                    fcmTokens: fcmTokens,
                    data: {
                        featureId: workOrder._id,
                        type: NotificationType.ORDER,
                    },
                    featureId: workOrder._id,
                    notificationData: {
                        // "customerName": customer.fullName,
                    },
                    ...titleAndBody,
                    remarks: "",
                    ...receivers,
                    thumbnail: "",
                    avatar: '',
                    senderName: 'O2 Click',
                    notificationtype: NotificationType.ORDER
                };

                if (employee || workOrder.manager) {
                    if (employee && fcmTokens.length > 0) {
                        sendPushNotification(notificationDetails);
                    }
                    createNotification(notificationDetails);
                }

            }
        }



        return res.status(200).send({
            success: true,
            result: workOrder,
            rzpOrderId: rzpOrderId,
            message: "Service conversion requested successfully",
        });

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to convert to express",
            error: error,
        });
    }
}

