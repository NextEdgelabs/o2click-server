import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { User } from "../user/User";
import { Service } from "../serviceModule/service.model";

export enum EmployeeType {
  ADMIN = "Admin",
  MANAGER = "Manager",
  EMPLOYEE = "Employee",
}

export class Employee extends User {
  @prop({ default: 0 })
  completedCount: number;

  @prop({ default: 0 })
  failedCount: number;

  @prop({ default: 0 })
  assignedCount: number;

  @prop({ default: 0 })
  overdueCount: number;

  @prop({ default: 0 })
  totalEarnedMoney: number;

  @prop({})
  bankName: String;

  @prop({})
  accountHolderName: String;

  @prop({})
  accountNumber: String;

  @prop({})
  IFSCCode: String;

  @prop({})
  upiId: String;

  @prop({})
  empAddress: String;

  @prop()
  accessControlList: [string];

  @prop({ enum: EmployeeType })
  employeeType: EmployeeType;

  @prop({ ref: () => Service })
  service: Ref<Service>[];

  @prop()
  imageUrl: string;

  @prop({ default: new Date() })
  lastActiveTime: Date;
}

export const EmployeeModel = getModelForClass(Employee, {
  schemaOptions: { timestamps: true },
});
