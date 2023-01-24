import { getModelForClass, prop } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class TGUser {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop()
    fullName: string;

    @prop({ unique: true })
    email: string;

    @prop({ unique: true, required: true })
    phone: string;

    @prop()
    gender: string;

    @prop()
    dob: Date;

    @prop()
    address: string;
}

export const TGUserModel = getModelForClass(TGUser, {
    schemaOptions: { timestamps: true },
});