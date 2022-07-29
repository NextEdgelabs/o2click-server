import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { User } from "../user/User";

export class Employee extends User {

    @prop({ default: 0 })
    completedCount: number;

    @prop({ default: 0 })
    assignedCount: number;

    @prop({ default: 0 })
    overdueCount: number;

    @prop({ default: 0 })
    balance: number;

    @prop({ default: 0 })
    totalEarnedMoney: number;

    @prop({})
    bankName: String;

    @prop({})
    accountNumber: String;

    @prop({})
    IFSCCode: String;

    @prop({})
    upiId: String;

    @prop({})
    empAddress: String;

}

export const EmployeeModel = getModelForClass(Employee, {
    schemaOptions: { timestamps: true },
});
