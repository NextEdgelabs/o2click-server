"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageModel = exports.Message = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const chatroom_model_1 = require("./chatroom.model");
class Message {
}
__decorate([
    (0, typegoose_1.prop)({ ref: () => customer_model_1.Customer }),
    __metadata("design:type", Object)
], Message.prototype, "customer", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], Message.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], Message.prototype, "admin", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], Message.prototype, "mainAdmin", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => chatroom_model_1.ChatRoom }),
    __metadata("design:type", Object)
], Message.prototype, "chatRoom", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], Message.prototype, "content", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], Message.prototype, "isViewed", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], Message.prototype, "isDelivered", void 0);
exports.Message = Message;
exports.MessageModel = (0, typegoose_1.getModelForClass)(Message, {
    schemaOptions: { timestamps: true },
});
