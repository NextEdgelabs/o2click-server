import { Request, Response, NextFunction } from "express";
import { UserModel } from "../user/User";
import Razorpay from "razorpay";
import { TransactionModel, TransactionMedium, TransactionStatus, TransactionType, TransactionFor } from "./transaction.model";
import { WorkOrderModel } from "../serviceModule/work.order.model";
import { WithdrawRequestModel } from "./withdrawRequest.model";
import { UserRole } from "../chatModule/message.model";
import { CustomerModel } from "../customerModule/customer.model";

export async function initializeTransaction(transactionData: any) {
    return new Promise(async (res, rej) => {
        // const admin = await UserModel.findOne({ role: UserRole.ADMIN });

        let trans = await TransactionModel.create({
            customer: transactionData.userRole == UserRole.CUSTOMER ? transactionData.user : undefined,
            employee: transactionData.userRole == UserRole.EMPLOYEE ? transactionData.user : undefined,
            admin: transactionData.userRole == UserRole.ADMIN ? transactionData.user : undefined,
            manager: transactionData.userRole == UserRole.MANAGER ? transactionData.user : undefined,
            service: transactionData.service,
            workOrder: transactionData.workOrder,
            from: transactionData.user,
            to: transactionData.to,
            rzpOrderId: transactionData.razorPayId,
            transactionStatus: transactionData.cashAmount <= 0 ? TransactionStatus.SUCCESS : TransactionStatus.PENDING,
            transactionType: transactionData.transactionType,
            transactionFor: transactionData.transactionFor,
            transactionMedium: transactionData.transactionMedium,
            totalAmount: transactionData.totalAmount,
            cashAmount: transactionData.cashAmount,
            walletAmount: transactionData.walletAmount,
        });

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

        //   const existingOrder = await OrderModel.findOne({ rzpOrderId: transaction.rzpOrderId });
        //   if (existingOrder && existingOrder.appliedFreeCredits > 0) {
        //     const updatedUser = await UserModel.findByIdAndUpdate(existingOrder.user, { $inc: { printCredits: -existingOrder.appliedFreeCredits } });
        //   }

        const order = await WorkOrderModel.findOneAndUpdate(
            { rzpOrderId: transaction.rzpOrderId },
            { transactionStatus: TransactionStatus.SUCCESS, transactionId: transaction._id },
            { new: true, runValidators: true }
        );

        console.log("updateTransactionStatus END");

        return res.status(200).json("payment saved");
    } catch (error) {
        return res.status(200).json("payment saved");
    }
};

export const fetchTransactionsByUserId = async (req: Request, res: Response) => {
    try {
        const { userRole, startDate, endDate } = req.body;

        let transactions;
        let dailyAmount = 0;
        let monthlyAmount = 0;

        if (userRole == UserRole.CUSTOMER) {
            transactions = await TransactionModel.find({ customer: req.body.user, transactionStatus: TransactionStatus.SUCCESS }).sort({ createdAt: -1 })
                .populate('service');
        } else if (userRole == UserRole.EMPLOYEE) {
            transactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: startDate, $lt: endDate } }).sort({ createdAt: -1 });
        } else {
            transactions = await TransactionModel.find({ admin: req.body.user, transactionStatus: TransactionStatus.SUCCESS }).sort({ createdAt: -1 });
        }

        // Calculate daily and monthly earnings
        if (userRole == UserRole.EMPLOYEE) {

            let earningsStartDate = new Date(new Date().setHours(0, 0, 0, 0));
            let earningsEndTime = new Date(new Date().setHours(23, 59, 59, 59));
            const todaysTransactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
            if (todaysTransactions) {
                todaysTransactions.forEach((transaction) => {
                    if (transaction.transactionType == TransactionType.CREDIT) {
                        dailyAmount += transaction.totalAmount;
                    }
                });
            }

            const date = new Date();
            earningsStartDate = new Date(date.getFullYear(), date.getMonth() - 1, date.getDay());
            earningsEndTime = new Date(date.setHours(23, 59, 59, 59));
            const monthlyTransactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: earningsStartDate, $lt: earningsEndTime } });
            if (monthlyTransactions) {
                monthlyTransactions.forEach((transaction) => {
                    if (transaction.transactionType == TransactionType.CREDIT) {
                        monthlyAmount += transaction.totalAmount;
                    }
                });
            }
        }


        if (transactions) {
            return res.status(200).send({
                message: "Transactions fetched successfully",
                success: true,
                result: transactions,
                dailyAmount: dailyAmount,
                monthlyAmount: monthlyAmount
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