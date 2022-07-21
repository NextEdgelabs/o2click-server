import { Response, NextFunction } from "express";
import { UserModel, UserRole } from "../user/User";
import Razorpay from "razorpay";
import { TransactionModel, TransactionMedium, TransactionStatus } from "./transaction.model";
import { ServiceRequestModel } from "../serviceModule/serviceRequest.model";

export async function initializeTransaction(
    user: any,
    service: any,
    razorPayId: any,
    transactionType: any,
    transactionMedium: any,
    amount: any
) {
    return new Promise(async (res, rej) => {
        const admin = await UserModel.findOne({ role: UserRole.ADMIN });

        let trans = await TransactionModel.create({
            user: user,
            service: service,
            from: user,
            to: admin?._id,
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