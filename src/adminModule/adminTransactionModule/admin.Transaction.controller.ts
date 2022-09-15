import { Response, Request } from "express";
import { TransactionModel } from "../../appModule/transactionModule/transaction.model";

export const fetchAllTransaction = async (req: Request, res: Response) => {
    try {

        const services = await TransactionModel.find().populate('customer').populate('service').populate('employee');

        if (services) {
            return res.status(200).send({
                message: "Transaction fetched successfully",
                success: true,
                result: services,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch transaction"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch transaction",
            error: error,
        });
    }
}

export const fetchTransactionDetailsWithId = async (req: Request, res: Response) => {
    try {
        const { transactionID } = req.params;
        const transaction = await TransactionModel.findOne({ _id: transactionID }).populate('service').populate('customer').populate('employee');

        if (transaction) {
            return res.status(200).send({
                message: "Transcation details fetched with id successfully",
                success: true,
                result: transaction,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch new transaction"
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

