import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Customer } from "../customerModule/customer.model";
import { Employee } from "../employeeModule/employee.model";

export enum NotificationType {
  MESSAGE = "Message",
  SIGNUP = "Signup",
  ORDER = "Order",
  TRANSACTION = "Transaction"
}

export class Notification {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop({ ref: Customer })
  customer: Ref<Customer>;

  @prop({ ref: Employee })
  employee: Ref<Employee>;

  @prop({ ref: Employee })
  manager: Ref<Employee>;

  @prop()
  featureId: ObjectId;

  @prop()
  title: string;

  @prop()
  body: string;

  @prop()
  thumbnail: string;

  @prop({ default: false })
  isViewed: Boolean;

  @prop({})
  avatar: String;

  @prop({})
  senderName: String;

  @prop({ enum: NotificationType })
  type: NotificationType;

}

export const NotificationModel = getModelForClass(Notification, {
  schemaOptions: { timestamps: true },
});
