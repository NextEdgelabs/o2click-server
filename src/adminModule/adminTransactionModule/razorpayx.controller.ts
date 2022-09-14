import { Response, Request } from "express";
import { WithdrawRequestModel } from "./../../appModule/transactionModule/withdrawRequest.model";
import { TransactionModel } from "../../appModule/transactionModule/transaction.model";
const axios = require("axios").default;


export const createEmployeePayout = async (req: Request, res: Response) => {

    try {

        const { request_id } = req.body;

        const withdrawalRequest = await WithdrawRequestModel.findById(request_id)
            .populate("employee");

        if (!withdrawalRequest) {
            res.status(200).send({
                success: false,
                message: 'Withdrawal request not found',
            });

        } else {

            const url = "https://api.razorpay.com/v1/payouts";

            // const headers = {
            //     "Content-Type": "application/json",
            //     "withCredentials": true,
            //     "auth": {
            //         username: "rzp_test_HAioLmhDfrbNxi",
            //         password: "BVGmIvKKQ0esBBWcB8jMWBzG"
            //     }
            // };

            const employee: any = withdrawalRequest.employee;

            var credentials = btoa("rzp_test_HAioLmhDfrbNxi" + ':' + "BVGmIvKKQ0esBBWcB8jMWBzG");
            var basicAuth = 'Basic ' + credentials;

            const headers = { 'Authorization': basicAuth, "Content-Type": "application/json", }

            const body = {
                "account_number": process.env.RAZORPAY_X_ACCOUNTNO,
                "amount": withdrawalRequest.amount * 100,
                "currency": "INR",
                "mode": "IMPS",
                "purpose": "payout",
                "fund_account": {
                    "account_type": "bank_account",
                    "bank_account": {
                        "name": employee.fullName,
                        "ifsc": employee.IFSCCode,
                        "account_number": employee.accountNumber
                    },
                    "contact": {
                        "name": employee.fullName,
                        "email": employee.email,
                        "contact": employee.phone,
                        "type": "employee",
                        "reference_id": employee._id,
                        // "notes": {
                        //     "notes_key_1": "Tea, Earl Grey, Hot",
                        //     "notes_key_2": "Tea, Earl Grey… decaf."
                        // }
                    }
                },
                "queue_if_low_balance": false,
                "reference_id": withdrawalRequest._id,
                "narration": "O2 Click redeem payout",
                // "notes": {
                //     "notes_key_1": "Beam me up Scotty",
                //     "notes_key_2": "Engage"
                // }
            };

            await axios.post(url, body, { headers: headers })
                .then(function (response: any) {
                    res.status(200).send({
                        success: true,
                        message: 'Payout created successfully',
                        result: response.data,
                    });
                })
                .catch(function (error: any) {
                    res.status(200).send({
                        success: true,
                        employeeExists: true,
                        error: error,
                    });
                });
        }

    } catch (e) {
        res.status(400).send({
            success: false,
            message: 'Faild to create payout',
            error: e.message,
        });
    }
}
