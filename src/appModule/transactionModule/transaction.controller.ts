import { Request, Response, NextFunction } from "express";
import { UserModel } from "../user/User";
import Razorpay from "razorpay";
import { TransactionModel, TransactionMedium, TransactionStatus, TransactionType, TransactionFor } from "./transaction.model";
import { ServiceStatus, TransactionStatus as WTS, WorkOrder } from "./../serviceModule/work.order.model";
import { WorkOrderModel } from "../serviceModule/work.order.model";
import { WithdrawRequestModel } from "./withdrawRequest.model";
import { UserRole } from "../chatModule/message.model";
import { CustomerModel } from "../customerModule/customer.model";
import { AppConfigModel } from "../appGeneralInfo/model/appConfig.model";
import { NotificationType } from "../notificationModule/notification";
import { createNotification, sendPushNotification } from "../notificationModule/notification.controller";
import { EmployeeModel } from "../employeeModule/employee.model";

export async function initializeTransaction(transactionData: any) {

    const data = {
        customer: transactionData.customer,
        employee: transactionData.employee,
        service: transactionData.service,
        workOrder: transactionData.workOrder,
        rzpOrderId: transactionData.razorPayId,
        transactionStatus: transactionData.transactionStatus,
        transactionType: transactionData.transactionType,
        transactionFor: transactionData.transactionFor,
        transactionMedium: transactionData.transactionMedium,
        totalAmount: transactionData.totalAmount,
        cashAmount: transactionData.cashAmount,
        walletAmount: transactionData.walletAmount,

        rzpRefundId: transactionData.rzpRefundId,
        paidSuccesOn: transactionData.paidSuccesOn,
    };

    return new Promise(async (res, rej) => {

        let trans = await TransactionModel.create(data);

        if (!trans) {
            rej(null);
        } else {
            res(trans);
        }
    });
}



export const updateTransactionStatus = async (
    req: any,
    res: Response,
    next: NextFunction
) => {
    try {
        console.log("updateTransactionStatus START");
        const secret = process.env.RAZOR_PAY_WEBHOOKS_SECRET;
        const reqBody = JSON.stringify(req.body);
        const signature = req.headers["x-razorpay-signature"];
        console.log("payment started");
        // console.log(JSON.stringify(req.body, null, 2));
        console.log(signature);
        console.log(Razorpay.validateWebhookSignature(reqBody, signature, secret));

        // CHECK FOR VALID REQUEST
        if (!Razorpay.validateWebhookSignature(reqBody, signature, secret)) {
            return res.status(200).json("Not a valid razorpay request");
        }

        if (req.body.event.includes("payment") || req.body.event.includes("order")) {
            const entity = req.body.payload.payment.entity;

            if (entity == undefined || entity == null) {
                return res.status(200).json("Invalid Response. NO Entity received");

            }

            //CHECK DUPLICATE REQUEST
            const transactionResponse: any = await TransactionModel.findOne({
                rzpPaymentId: entity.id,
            });

            if (transactionResponse) {
                console.log("duplicate request");
                return res.status(200).json("duplicate request");
            }

            // CHECK PAYMENT AUTHORIZED
            if (entity.status != "authorized") {
                console.log("error response");
                return res.status(200).json("Bad request");
            }

            // SAVE Transaction DATA
            const transaction = await TransactionModel.findOne({
                rzpOrderId: entity.order_id,
            });

            if (!transaction) {
                console.log("transaction not found");
                return res.status(200).json("transaction not found");
            }

            if (transaction.transactionFor == TransactionFor.WORKORDER) {
                const customer = await CustomerModel.findByIdAndUpdate(transaction.customer, {
                    $inc: { walletBalance: -transaction.walletAmount }
                }, { new: true });
            }

            transaction.rzpPaymentId = entity.id;
            transaction.transactionStatus = TransactionStatus.SUCCESS;
            transaction.paidSuccesOn = new Date();
            transaction.save();


            console.log("transaction: " + transaction);

            const order = await WorkOrderModel.findOne(
                { rzpOrderId: { $in: [transaction.rzpOrderId] } }
            );

            if (order) {
                if (order.convertToExpressTransactionStatus != null) {
                    order.convertToExpressTransactionStatus = WTS.SUCCESS;
                    order.isUrgent = true;

                    let newDueDate = new Date();
                    newDueDate = new Date(newDueDate.setDate(newDueDate.getDate() + 1));
                    order.customerDueDate = newDueDate;
                    order.employeeDueDate = newDueDate;

                    let fcmTokens: any = [];
                    let receivers: any = {};
                    let employee;

                    if (order.manager) {
                        receivers.manager = order.manager;
                    }
                    if (order.employee) {
                        receivers.employee = order.employee;

                        employee = await EmployeeModel.findById(order.employee);
                        if (employee) {
                            fcmTokens = employee.fcmTokens;
                        }
                    }


                    const titleAndBody = { title: `Service request converted to express`, body: `Tap to view` };

                    let notificationDetails = {
                        notification: titleAndBody,
                        fcmTokens: fcmTokens,
                        data: {
                            featureId: order._id,
                            type: NotificationType.ORDER,
                        },
                        featureId: order._id,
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

                    if (employee || order.manager) {
                        if (employee && fcmTokens.length > 0) {
                            sendPushNotification(notificationDetails);
                        }
                        createNotification(notificationDetails);
                    }


                } else {
                    order.transactionStatus = WTS.SUCCESS;
                    order.transactionId = transaction._id;
                }

                order.save();
            }

            // const order = await WorkOrderModel.findOneAndUpdate(
            //     { rzpOrderId: { $in: [transaction.rzpOrderId] } },
            //     { transactionStatus: WTS.SUCCESS, transactionId: transaction._id },
            //     { new: true, runValidators: true }
            // );

        } else if (req.body.event.includes("refund")) {
            console.log('REFUND WEBHOOK');

            const rzp_refund_id = req.body.payload.refund.entity.id;
            const rzp_order_id = req.body.payload.payment.entity.order_id;

            if (req.body.event == "refund.created") {
                console.log('REFUND CREATED');

                const workOrder = await WorkOrderModel.findOneAndUpdate(
                    { rzpOrderId: { $in: [rzp_order_id] } },
                    { transactionStatus: WTS.REFUNDPROCESSING }
                );

            } else if (req.body.event == "refund.processed") {
                console.log('REFUND PROCESSED');

                const workOrder: any = await WorkOrderModel.findOneAndUpdate(
                    { rzpOrderId: { $in: rzp_order_id } },
                    {
                        transactionStatus: WTS.REFUNDCOMPLETED,
                        refundedOn: new Date(),
                    }
                );

                if (workOrder) {

                    const refundTransaction = await initializeTransaction({
                        customer: workOrder.customer,
                        workOrder: workOrder._id,
                        service: workOrder.service,
                        transactionStatus: TransactionStatus.SUCCESS,
                        transactionType: TransactionType.CREDIT,
                        transactionMedium: (workOrder.refundData['refundWallet'] > 0)
                            ? TransactionMedium.HYBRID
                            : TransactionMedium.CASH,
                        transactionFor: TransactionFor.REFUND,
                        cashAmount: workOrder.refundData['refundCash'],
                        walletAmount: workOrder.refundData['refundWallet'],
                        totalAmount: workOrder.refundData['refundCash'] + workOrder.refundData['refundWallet'],

                        rzpRefundId: rzp_refund_id,
                        paidSuccesOn: new Date(),
                    });

                    if (refundTransaction && workOrder.refundData['refundWallet'] > 0) {
                        await CustomerModel.findByIdAndUpdate(workOrder.customer, {
                            $inc: { walletBalance: workOrder.refundData['refundWallet'] }
                        });
                    }

                }
            }


        }

        console.log("updateTransactionStatus END");

        return res.status(200).json("payment saved");
    } catch (error) {
        return res.status(200).json("payment saved");
    }
};


export async function checkAndGiveCashback(workOrder: any) {
    //CASHBACK

    let cashbackTransaction: any;

    const today = new Date();
    let startDate = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0, 0);
    let endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 0);
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 2, 0, 0, 0, 0);

    if (lastMonth.getMonth() == workOrder.createdAt.getMonth()
        && lastMonth.getFullYear() == workOrder.createdAt.getFullYear()) {
        startDate = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1, 0, 0, 0, 0);
        endDate = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0, 23, 59, 59, 0);
    }

    const previousOrders = await WorkOrderModel.find({
        customer: workOrder.customer,
        createdAt: { $gt: startDate, $lt: endDate },
        cashbackGiven: false,
        customerServiceStatus: ServiceStatus.COMPLETED
    }).sort({ createdAt: -1 });

    const cashbackConfig = await AppConfigModel.findOne({ type: "Cashback" });

    if (cashbackConfig && previousOrders && previousOrders.length >= (cashbackConfig.value["orderCount"])) {

        // previousOrders.push(workOrder);

        let totalCashBackToGive: number = 0;
        let updateOrdersData: any = [];

        // Calculate Cashback to give
        const isPercent = cashbackConfig.value["amountPerOrder"]["isPercent"];
        previousOrders.forEach((o) => {
            const cashbackForOrder = isPercent ?
                ((cashbackConfig.value["amountPerOrder"]["value"] * o.totalAmount) / 100)
                : cashbackConfig.value["amountPerOrder"]["value"];

            updateOrdersData.push({
                _id: o._id,
                cashbackForOrder: cashbackForOrder
            });

            totalCashBackToGive += cashbackForOrder;
        });
        // Calculate Cashback to give


        // Update Customer wallet
        const cashbackUpdatedWalletCustomer = await CustomerModel.findByIdAndUpdate(workOrder.customer, {
            $inc: { walletBalance: totalCashBackToGive }
        }, { new: true });
        // Update Customer wallet

        // Create cashback transaction
        if (cashbackUpdatedWalletCustomer) {

            // Update Previous WorkOrders
            // const updatedOrders = await WorkOrderModel.updateMany(
            //     { _id: { $in: updateOrdersData } },
            //     { cashbackGiven: true }
            // );
            for (let i = 0; i < updateOrdersData.length; i++) {
                await WorkOrderModel.findByIdAndUpdate(updateOrdersData[i]._id, {
                    cashbackGiven: true,
                    cashbackAmount: updateOrdersData[i].cashbackForOrder,
                });
            }
            // Update Previous WorkOrders

            cashbackTransaction = await initializeTransaction({
                customer: workOrder.customer,
                transactionStatus: TransactionStatus.SUCCESS,
                transactionType: TransactionType.CREDIT,
                transactionMedium: TransactionMedium.WALLET,
                transactionFor: TransactionFor.CASHBACK,
                cashAmount: 0,
                walletAmount: totalCashBackToGive,
                totalAmount: totalCashBackToGive,
            });
            // Create cashback transaction
        }
    }

    const customer = await CustomerModel.findById(workOrder.customer);

    if (customer && cashbackTransaction) {

        const titleAndBody = { title: 'O2 Cick', body: `You received a cashback of Rs. ${cashbackTransaction.totalAmount}` };

        let notificationDetails = {
            notification: titleAndBody,
            fcmTokens: customer.fcmTokens,
            data: {
                featureId: cashbackTransaction._id,
                type: NotificationType.TRANSACTION,
            },
            featureId: cashbackTransaction._id,
            notificationData: {
                // "customerName": customer.fullName,
            },
            ...titleAndBody,
            remarks: "",
            customer: customer._id,
            thumbnail: "",
            avatar: '',
            senderName: 'O2 Click',
            notificationtype: NotificationType.ORDER
        };

        sendPushNotification(notificationDetails);
        createNotification(notificationDetails);
    }
    return true;
    //CASHBACK
}


export const fetchTransactionsByUserId = async (req: Request, res: Response) => {
    try {
        const { userRole, startDate, endDate } = req.body;

        let transactions;
        // let dailyAmount = 0;
        // let monthlyAmount = 0;

        if (userRole == UserRole.CUSTOMER) {
            transactions = await TransactionModel.find({
                customer: req.body.user,
                $or: [
                    { transactionStatus: TransactionStatus.SUCCESS },
                    { transactionStatus: TransactionStatus.REFUNDED },
                ]
            }).sort({ createdAt: -1 })
                .populate('service');

        } else if (userRole == EmployeeType.EMPLOYEE) {
            transactions = await TransactionModel.find({
                employee: req.body.user,
                transactionStatus: TransactionStatus.SUCCESS,
                // createdAt: { $gt: startDate, $lt: endDate }
            }).sort({ createdAt: -1 })
                .populate('service');

        } else {
            transactions = await TransactionModel.find({ admin: req.body.user, transactionStatus: TransactionStatus.SUCCESS }).sort({ createdAt: -1 });
        }

        // Calculate daily and monthly earnings
        // if (userRole == UserRole.EMPLOYEE) {

        //     let earningsStartDate = new Date(new Date().setHours(0, 0, 0, 0));
        //     let earningsEndTime = new Date(new Date().setHours(23, 59, 59, 59));
        //     const todaysTransactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
        //     if (todaysTransactions) {
        //         todaysTransactions.forEach((transaction) => {
        //             if (transaction.transactionType == TransactionType.CREDIT) {
        //                 dailyAmount += transaction.totalAmount;
        //             }
        //         });
        //     }

        //     const date = new Date();
        //     earningsStartDate = new Date(date.getFullYear(), date.getMonth() - 1, date.getDay());
        //     earningsEndTime = new Date(date.setHours(23, 59, 59, 59));
        //     const monthlyTransactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
        //     if (monthlyTransactions) {
        //         monthlyTransactions.forEach((transaction) => {
        //             if (transaction.transactionType == TransactionType.CREDIT) {
        //                 monthlyAmount += transaction.totalAmount;
        //             }
        //         });
        //     }
        // }


        if (transactions) {
            return res.status(200).send({
                message: "Transactions fetched successfully",
                success: true,
                result: transactions,
                // dailyAmount: dailyAmount,
                // monthlyAmount: monthlyAmount
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch transactions"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch transactions",
            error: error,
        });
    }
};

export const createWithdrawRequest = async (req: Request, res: Response) => {
    try {
        const { user } = req.body;
        req.body.employee = user;

        const withdrawRequest = await WithdrawRequestModel.create({ ...req.body });

        if (withdrawRequest) {
            return res.status(200).send({
                message: "Withdraw request sent successfully",
                success: true,
                result: withdrawRequest,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to send withdraw request"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to send withdraw request",
            error: error,
        });
    }
};