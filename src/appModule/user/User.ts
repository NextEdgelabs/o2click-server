import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export enum UserRole {
  CUSTOMER = "Customer",
  EMPLOYEE = "Employee",
  ADMIN = "Admin",
  MAINADMIN = "MainAdmin"
}

export class Address {
  readonly _id: ObjectId;

   @prop()
  isDefault : Boolean;

   @prop()
  type: String;

   @prop()
  residence: String;

   @prop()
    area: String;

   @prop()
    city: String;

   @prop()
    state: String;

   @prop()
    pincode: String;

   @prop()
    landmark: String;
  
}

export class User {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop()
  fullName: string;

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

  @prop({ enum: UserRole })
  role: UserRole;

  @prop()
  avatar: string;

  @prop()
  currentAddress: {
    "index": number,
    "type": String,
    "residence": String
    "area": String,
    "city": String,
    "state": String,
    "pincode": String,
    "landmark": String,
  };

  @prop({type: Address})
  addresses: Address[];

  @prop()
  couponUsed: ObjectId[];
}

export const UserModel = getModelForClass(User, {
  schemaOptions: { timestamps: true },
});
