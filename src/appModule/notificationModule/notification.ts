import { prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";
import { User } from "../user/User";

export class Notifcation 
{
    readonly _id : ObjectId;
  readonly createdAt: Date;
    

    @prop()
    isViewed :  Boolean;

    @prop()
    title : String;

    @prop({ref: () => User})
    user: Ref<User>;
    
    // @prop()

}