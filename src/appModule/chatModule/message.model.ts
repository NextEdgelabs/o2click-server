import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { ChatRoom } from "./chatroom.model";

export enum UserRole {
    CUSTOMER = "Customer",
    EMPLOYEE = "Employee",
    MANAGER = "Manager",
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
        "url": string,
        "docName": string,
        "type": string,
        "text": string,
        "thumbnail": string,
    };

    @prop({ default: false })
    isViewed: boolean;

    @prop({ default: false })
    isApproved: boolean;

    @prop({ default: false })
    isDelivered: boolean;

    @prop({ default: true })
    isActive: boolean;

    @prop({ default: false })
    isDeleted: boolean;

}

export const MessageModel = getModelForClass(Message, {
    schemaOptions: { timestamps: true },
});
