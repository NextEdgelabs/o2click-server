import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { User } from "../user/User";

export class Employee extends User {

    @prop()
    completedCount: number;

    @prop()
    assignedCount: number;

    @prop()
    overdueCount: number;

    @prop()
    earnedMoney: number;

}

export const EmployeeModel = getModelForClass(Employee, {
    schemaOptions: { timestamps: true },
});
