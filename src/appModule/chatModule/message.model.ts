import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";
import { User } from "../user/User";
import { ChatRoom } from "./chatroom.model";

export enum UserRole {
    CUSTOMER = "Customer",
    EMPLOYEE = "Employee",
    MANAGER = "Admin",
    ADMIN = "Admin"
}

export class Message {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop({})
    sender: ObjectId;

    @prop({ enum: UserRole })
    sentBy: UserRole;

    @prop({ ref: () => ChatRoom })
    chatRoom: Ref<ChatRoom>;

    @prop()
    content: {
        "url": String,
        "docName": String,
        "type": String,
        "text": String,
        "thumbnail": String,
    };

    @prop({ default: false })
    isViewed: boolean;

    @prop({ default: false })
    isDelivered: boolean;

}

export const MessageModel = getModelForClass(Message, {
    schemaOptions: { timestamps: true },
});
