import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";


export class Holiday {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    readonly updatedAt: Date;

    @prop()
    name: string;

    @prop({ unique: true })
    date: Date;
}

export const HolidayModel = getModelForClass(Holiday, {
    schemaOptions: { timestamps: true },
});
