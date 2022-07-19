import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class AdminAuthUser {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop()
  firstName: string;

  @prop()
  lastName: string;

  @prop({ required: true, unique: true })
  phone: string;

  @prop({ unique: true })
  email: string;

  @prop()
  password: string;

  @prop({ default: "ADMIN" })
  userRole: string;
}

export const AdminAuthUserModel = getModelForClass(AdminAuthUser, {
  schemaOptions: { timestamps: true },
});
