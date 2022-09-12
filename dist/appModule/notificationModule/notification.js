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
exports.NotificationModel = exports.Notification = exports.NotificationType = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const mongodb_1 = require("mongodb");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
var NotificationType;
(function (NotificationType) {
    NotificationType["MESSAGE"] = "Message";
    NotificationType["SIGNUP"] = "Signup";
    NotificationType["ORDER"] = "Order";
    NotificationType["TRANSACTION"] = "Transaction";
})(NotificationType = exports.NotificationType || (exports.NotificationType = {}));
class Notification {
}
__decorate([
    (0, typegoose_1.prop)({ ref: customer_model_1.Customer }),
    __metadata("design:type", Object)
], Notification.prototype, "customer", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: employee_model_1.Employee }),
    __metadata("design:type", Object)
], Notification.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: employee_model_1.Employee }),
    __metadata("design:type", Object)
], Notification.prototype, "manager", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], Notification.prototype, "featureId", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Notification.prototype, "title", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Notification.prototype, "body", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Notification.prototype, "thumbnail", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], Notification.prototype, "isViewed", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Notification.prototype, "avatar", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Notification.prototype, "senderName", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: NotificationType }),
    __metadata("design:type", String)
], Notification.prototype, "type", void 0);
exports.Notification = Notification;
exports.NotificationModel = (0, typegoose_1.getModelForClass)(Notification, {
    schemaOptions: { timestamps: true },
});
