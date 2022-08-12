import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";
import { Service } from "../serviceModule/service.model";
import { User } from "../user/User";

export class ChatRoom {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop({ ref: () => Customer })
    customer: Ref<Customer>;

    @prop({ ref: () => Employee })
    employee: Ref<Employee>;

    @prop({ ref: () => Employee })
    manager: Ref<Employee>;

    @prop({})
    workOrder: ObjectId;

}

export const ChatRoomModel = getModelForClass(ChatRoom, {
    schemaOptions: { timestamps: true },
});
