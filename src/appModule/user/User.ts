import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export enum UserRole {
  User = "User",
  Business = "Business",
}

export class User {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop()
  firstName: string;

  @prop()
  lastName: string;

  @prop()
  email?: string;

  @prop({ required: true })
  phone: string;

  @prop()
  dob: Date;

  @prop()
  gender: string;

  @prop()
  fcmTokens: string[];

  @prop()
  referralCode: number;

  @prop({ default: true })
  isActive: boolean;

  @prop({ default: false })
  isDeleted: boolean;

  @prop({ enum: UserRole, default: UserRole.User })
  role: UserRole;

  @prop()
  avatar: string;

  @prop()
  couponUsed: ObjectId[];
}

export const UserModel = getModelForClass(User, {
  schemaOptions: { timestamps: true },
});
