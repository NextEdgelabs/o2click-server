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
exports.WithdrawRequestModel = exports.WithdrawRequest = exports.WithdrawRequestStatus = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const employee_model_1 = require("../employeeModule/employee.model");
var WithdrawRequestStatus;
(function (WithdrawRequestStatus) {
    WithdrawRequestStatus["APPROVED"] = "Approved";
    WithdrawRequestStatus["DISAPPROVED"] = "Disapproved";
    WithdrawRequestStatus["PENDING"] = "Pending";
    WithdrawRequestStatus["FAILED"] = "Failed";
})(WithdrawRequestStatus = exports.WithdrawRequestStatus || (exports.WithdrawRequestStatus = {}));
class WithdrawRequest {
}
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], WithdrawRequest.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], WithdrawRequest.prototype, "amount", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: WithdrawRequestStatus, default: WithdrawRequestStatus.PENDING }),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "requestStatus", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WithdrawRequest.prototype, "withdrawOn", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "payoutId", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "fundAccountId", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "contactId", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "accountType", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Object)
], WithdrawRequest.prototype, "bankAccount", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "currency", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "status", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "mode", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Object)
], WithdrawRequest.prototype, "statusDetails", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], WithdrawRequest.prototype, "statusDetailsId", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Object)
], WithdrawRequest.prototype, "error", void 0);
exports.WithdrawRequest = WithdrawRequest;
exports.WithdrawRequestModel = (0, typegoose_1.getModelForClass)(WithdrawRequest, {
    schemaOptions: { timestamps: true },
});
