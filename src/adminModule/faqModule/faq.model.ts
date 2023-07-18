import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { Employee } from "../../appModule/employeeModule/employee.model";

export class Faq {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop()
  question: string;

  @prop()
  answer: string;


  @prop({ default: true })
  isActive: boolean;

  @prop({ default: false })
  isDeleted: boolean;
}

export const FaqModel = getModelForClass(Faq, {
  schemaOptions: { timestamps: true },
});
