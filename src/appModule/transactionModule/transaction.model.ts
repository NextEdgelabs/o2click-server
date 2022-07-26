import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { AdminAuthUser } from "../../adminModule/adminAuth/adminAuth";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";
import { Service } from "../serviceModule/service.model";
import { User } from "../user/User";


export enum TransactionType {
    CREDIT = "Credit",
    DEBIT = "Debit",
}

export enum TransactionStatus {
    SUCCESS = "Success",
    PENDING = "Pending",
    FAILED = "Failed",
    REFUND = "Refund",
}

export enum TransactionMedium {
    WALLET = "Wallet",
    REDEEM = "Redeem",
}

export class Transaction {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    readonly updatedAt: Date;

    @prop({ enum: TransactionType })
    transactionType: TransactionType;

    @prop({ ref: () => Customer })
    customer: Ref<Customer>;

    @prop({ ref: () => Employee })
    employee: Ref<Employee>;

    @prop({ ref: () => AdminAuthUser })
    admin: Ref<AdminAuthUser>;

    @prop({ ref: () => AdminAuthUser })
    mainAdmin: Ref<AdminAuthUser>;

    @prop()
    from: ObjectId

    @prop()
    to: ObjectId

    @prop()
    amount: number;

    @prop({ enum: TransactionStatus })
    transactionStatus: TransactionStatus;

    @prop({ enum: TransactionMedium })
    transactionMedium: TransactionMedium;

    @prop()
    rzpOrderId: string;

    @prop()
    rzpPaymentId: string;

    @prop()
    paidSuccesOn: Date;

    @prop()
    currentBalance: number;

    @prop({ ref: () => Service })
    service: Ref<Service>;
}

export const TransactionModel = getModelForClass(Transaction, {
    schemaOptions: { timestamps: true },
});
