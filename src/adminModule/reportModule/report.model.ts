import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Employee } from "../../appModule/employeeModule/employee.model";

export enum ReportStatus {
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  GENERATING = "GENERATING",
}

export enum ReportType {
  Employee = "Employee",
}

export class Report {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop({ enum: ReportStatus })
  status: ReportStatus;

  @prop({ enum: ReportType })
  type: ReportType;

  @prop()
  fileName: string;

  @prop({ ref: () => Employee })
  employee: Ref<Employee>;

  @prop()
  fileLink: string;

  @prop({})
  startedAt: Date;

  @prop({})
  endedAt: Date;

  @prop({ default: true })
  isActive: boolean;

  @prop({ default: false })
  isDeleted: boolean;
}

export const ReportModel = getModelForClass(Report, {
  schemaOptions: { timestamps: true },
});
