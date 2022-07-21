"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerModel = exports.Customer = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const User_1 = require("../user/User");
class Customer extends User_1.User {
}
exports.Customer = Customer;
exports.CustomerModel = (0, typegoose_1.getModelForClass)(Customer, {
    schemaOptions: { timestamps: true },
});
