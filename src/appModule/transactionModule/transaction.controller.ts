import { Request, Response, NextFunction } from "express";
import { UserModel, UserRole } from "../user/User";
import Razorpay from "razorpay";
import { TransactionModel, TransactionMedium, TransactionStatus } from "./transaction.model";
import { ServiceRequestModel } from "../serviceModule/serviceRequest.model";
import { WithdrawRequestModel } from "./withdrawRequest.model";

export async function initializeTransaction(
    user: any,
    userRole: any,
    to: any,
    service: any,
    razorPayId: any,
    transactionType: any,
    transactionMedium: any,
    amount: any
) {
    return new Promise(async (res, rej) => {
        // const admin = await UserModel.findOne({ role: UserRole.ADMIN });

        let trans = await TransactionModel.create({
            customer: userRole == UserRole.CUSTOMER ? user : undefined,
            employee: userRole == UserRole.EMPLOYEE ? user : undefined,
            admin: userRole == UserRole.ADMIN ? user : undefined,
            mainAdmin: userRole == UserRole.MAINADMIN ? user : undefined,
            service: service,
            from: user,
            to: to,
            rzpOrderId: razorPayId,
            transactionStatus: TransactionStatus.PENDING,
            transactionType: transactionType,
            amount: amount,
            transactionMedium: transactionMedium,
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

        transaction.rzpPaymentId = entity.id;
        transaction.transactionStatus = TransactionStatus.SUCCESS;
        transaction.paidSuccesOn = new Date();
        transaction.save();

        console.log("transaction: " + transaction);

        //   const existingOrder = await OrderModel.findOne({ rzpOrderId: transaction.rzpOrderId });
        //   if (existingOrder && existingOrder.appliedFreeCredits > 0) {
        //     const updatedUser = await UserModel.findByIdAndUpdate(existingOrder.user, { $inc: { printCredits: -existingOrder.appliedFreeCredits } });
        //   }

        const order = await ServiceRequestModel.findOneAndUpdate(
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
        if (userRole == UserRole.CUSTOMER) {
            transactions = await TransactionModel.find({ customer: req.body.user, transactionStatus: TransactionStatus.SUCCESS }).sort({ createdAt: -1 });
        } else if (userRole == UserRole.EMPLOYEE) {
            transactions = await TransactionModel.find({ employee: req.body.user, transactionStatus: TransactionStatus.SUCCESS, createdAt: { $gt: startDate, $lt: endDate } }).sort({ createdAt: -1 });
        } else {
            transactions = await TransactionModel.find({ admin: req.body.user, transactionStatus: TransactionStatus.SUCCESS }).sort({ createdAt: -1 });
        }

        if (transactions) {
            return res.status(200).send({
                message: "Transactions fetched successfully",
                success: true,
                result: transactions,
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