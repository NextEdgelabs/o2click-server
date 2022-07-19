import { getModelForClass, prop } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class AppConfig {
  readonly _id: ObjectId;

  readonly createdAt: Date;

  @prop()
  type: string;

  @prop()
  value: string;

  @prop()
  showButton: boolean;

  @prop()
  days: [Object];

  @prop()
  images: [string];

  @prop()
  reasons: [Object];

  @prop()
  commonType: string;
}

export const AppConfigModel = getModelForClass(AppConfig, {
  schemaOptions: { timestamps: true },
});
