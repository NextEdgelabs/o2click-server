import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class Service {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop()
    name: string;

    @prop()
    description: String;

    @prop()
    price: {
        'normal': number,
        'express': number
    };

    @prop()
    imageUrl: String;

    @prop({ default: false })
    isDeleted: boolean;

    @prop({ default: false })
    isDeletedCompletely: boolean;
    

}

export const ServiceModel = getModelForClass(Service, {
    schemaOptions: { timestamps: true },
});
