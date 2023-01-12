import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { AdminAuthUser } from "../../adminModule/adminAuth/adminAuth";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";
import { Service } from "../serviceModule/service.model";
import { User } from "../user/User";

export enum WithdrawRequestStatus {
    APPROVED = "Approved",
    DISAPPROVED = "Disapproved",
    PENDING = "Pending",
    FAILED = "Failed",
}


export class WithdrawRequest {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    readonly updatedAt: Date;

    @prop({ ref: () => Employee })
    employee: Ref<Employee>;

    @prop()
    amount: number;

    @prop({ enum: WithdrawRequestStatus, default: WithdrawRequestStatus.PENDING })
    requestStatus: WithdrawRequestStatus;

    @prop()
    withdrawOn: Date;

    @prop({})
    payoutId: string;

    @prop({})
    fundAccountId: string;

    @prop({})
    contactId: string;

    @prop({})
    accountType: string;

    @prop({})
    bankAccount: Object;

    @prop({})
    currency: string;

    @prop({})
    status: string;

    @prop({})
    mode: string;

    @prop({})
    statusDetails: Object;

    @prop({})
    statusDetailsId: string;

    @prop({})
    error: Object;

}

export const WithdrawRequestModel = getModelForClass(WithdrawRequest, {
    schemaOptions: { timestamps: true },
});
