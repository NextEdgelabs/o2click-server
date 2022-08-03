import { getModelForClass, prop, Ref } from "@typegoose/typegoose";
import { ObjectId } from "mongodb";

export class FinalResponse {

    @prop()
    text: string;

    @prop()
    documents: [{
        name: String,
        fileUrl: String
    }];

    @prop()
    audioNotes: [{
        name: String,
        fileUrl: String
    }];

}

