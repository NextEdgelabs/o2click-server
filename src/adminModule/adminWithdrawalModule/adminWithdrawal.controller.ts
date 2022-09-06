import { WithdrawRequestModel } from "../../appModule/transactionModule/withdrawRequest.model";
import { Response, Request } from "express";


export const fetchWithdrawalRequest = async (req: Request, res: Response) => {
    try{
        const withdrawRequest = await WithdrawRequestModel.find({}).populate('employee');
        if (withdrawRequest) {
            return res.status(200).send({
                message: " withdrawRequests fetched successfully",
                success: true,
                result: withdrawRequest,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch  withdrawRequests"
            });

        }

    }catch(err){
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        })
    }
}
