import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";
import { User } from "../user/User";
import { FinalResponse } from "./final.response.model";
import { Service } from "./service.model";

export enum ServiceStatus {
    PENDING = 'Pending',
    ASSIGNED = 'Assigned',
    STUCK = 'Stuck',
    INPROGRESS = 'Inprogress',
    COMPLETED = 'Completed',
    CANCELLED = 'Cancelled',
    REJECTED = 'Rejected',
}

export enum TransactionStatus {
    SUCCESS = "Success",
    PENDING = "Pending",
    FAILED = "Failed",
    REFUNDINITIATED = "Refund Initiated",
    REFUNDPROCESSING = "Refund Processing",
    REFUNDCOMPLETED = "Refund Completed",
}

export enum TransactionMedium {
    WALLET = "Wallet",
    CASH = "Cash",
    HYRBID = "Hybrid"
}


export class WorkOrder {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop()
    query: string;

    @prop()
    instructions: string;

    @prop()
    documents: [{
        name: String,
        fileUrl: String,
        date: Date,
    }];

    @prop()
    audioNotes: [{
        name: String,
        fileUrl: String
    }];

    @prop()
    finalResponse: FinalResponse;

    @prop({ enum: ServiceStatus, default: ServiceStatus.PENDING })
    customerServiceStatus: ServiceStatus;

    @prop({ enum: ServiceStatus, default: ServiceStatus.PENDING })
    employeeServiceStatus: ServiceStatus;

    @prop()
    transactionId: ObjectId;

    @prop({ enum: TransactionStatus, default: TransactionStatus.PENDING })
    transactionStatus: TransactionStatus;

    @prop({ enum: TransactionMedium })
    transactionMedium: TransactionMedium;

    @prop()
    rzpOrderId: String[];

    @prop({ ref: () => Customer })
    customer: Ref<Customer>;

    @prop()
    address: Object;

    @prop({ ref: () => Employee })
    employee: Ref<Employee>;

    @prop({ ref: () => Employee })
    manager: Ref<Employee>;

    @prop({ ref: () => Service })
    service: Ref<Service>;

    @prop()
    customerDueDate: Date;

    @prop()
    employeeDueDate: Date;

    @prop()
    completedOn: Date;

    @prop()
    cancelledOn: Date;

    @prop()
    totalAmount: number;

    @prop({ default: 0 })
    walletAmount: number;

    @prop({})
    cashAmount: number;

    @prop()
    employeeCut: number;

    @prop({ default: false })
    employeeCutSettled: boolean;

    @prop()
    invoice: String;

    @prop()
    chatRoomId: ObjectId;

    @prop({ default: false })
    isUrgent: boolean;

    @prop({ default: false })
    isOverDue: boolean;

    @prop()
    refundedOn: Date;

    @prop()
    refundData: Object;

    @prop()
    feedback: {
        "rating": number,
        "feedback": String
    };

    @prop({ default: false })
    wasInstantCashback: Boolean;

    @prop({ default: false })
    cashbackGiven: Boolean;

    @prop({ default: 0 })
    cashbackAmount: number;

    @prop()
    stuckReason: string;

    @prop()
    price: Object;

    @prop({ enum: TransactionStatus })
    convertToExpressTransactionStatus: TransactionStatus;

    @prop()
    conversionTotalAmount: number;

    @prop({ default: 0 })
    conversionWalletAmount: number;

    @prop({})
    conversionCashAmount: number;

}

export const WorkOrderModel = getModelForClass(WorkOrder, {
    schemaOptions: { timestamps: true },
});
