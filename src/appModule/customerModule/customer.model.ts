import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { User } from "../user/User";

export class Customer extends User  {
   
}

export const CustomerModel = getModelForClass(Customer, {
    schemaOptions: { timestamps: true },
});
