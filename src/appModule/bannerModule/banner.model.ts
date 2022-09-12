import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class Banner {
    readonly _id: ObjectId;

    readonly createdAt: Date;

    @prop()
    imageUrl: string;

    @prop()
    link: string;

    @prop()
    path: string;

    @prop({ default: false })
    isDeleted: boolean;
}

export const BannerModel = getModelForClass(Banner, {
    schemaOptions: { timestamps: true },
});
