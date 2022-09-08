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
exports.TransactionModel = exports.Transaction = exports.TransactionFor = exports.TransactionMedium = exports.TransactionStatus = exports.TransactionType = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const mongodb_1 = require("mongodb");
const adminAuth_1 = require("../../adminModule/adminAuth/adminAuth");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const service_model_1 = require("../serviceModule/service.model");
const work_order_model_1 = require("../serviceModule/work.order.model");
var TransactionType;
(function (TransactionType) {
    TransactionType["CREDIT"] = "Credit";
    TransactionType["DEBIT"] = "Debit";
})(TransactionType = exports.TransactionType || (exports.TransactionType = {}));
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["SUCCESS"] = "Success";
    TransactionStatus["PENDING"] = "Pending";
    TransactionStatus["FAILED"] = "Failed";
    TransactionStatus["REFUND"] = "Refund";
})(TransactionStatus = exports.TransactionStatus || (exports.TransactionStatus = {}));
var TransactionMedium;
(function (TransactionMedium) {
    TransactionMedium["WALLET"] = "Wallet";
    TransactionMedium["CASH"] = "Cash";
    TransactionMedium["HYBRID"] = "Hybrid";
})(TransactionMedium = exports.TransactionMedium || (exports.TransactionMedium = {}));
var TransactionFor;
(function (TransactionFor) {
    TransactionFor["CASHBACK"] = "Cashback";
    TransactionFor["WORKORDER"] = "Work Order";
    TransactionFor["REDEEM"] = "Redeem";
})(TransactionFor = exports.TransactionFor || (exports.TransactionFor = {}));
class Transaction {
}
__decorate([
    (0, typegoose_1.prop)({ ref: () => customer_model_1.Customer }),
    __metadata("design:type", Object)
], Transaction.prototype, "customer", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], Transaction.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => adminAuth_1.AdminAuthUser }),
    __metadata("design:type", Object)
], Transaction.prototype, "admin", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => adminAuth_1.AdminAuthUser }),
    __metadata("design:type", Object)
], Transaction.prototype, "mainAdmin", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], Transaction.prototype, "from", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], Transaction.prototype, "to", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], Transaction.prototype, "totalAmount", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], Transaction.prototype, "cashAmount", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], Transaction.prototype, "walletAmount", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionType }),
    __metadata("design:type", String)
], Transaction.prototype, "transactionType", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionStatus }),
    __metadata("design:type", String)
], Transaction.prototype, "transactionStatus", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionMedium }),
    __metadata("design:type", String)
], Transaction.prototype, "transactionMedium", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionFor }),
    __metadata("design:type", String)
], Transaction.prototype, "transactionFor", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Transaction.prototype, "rzpOrderId", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Transaction.prototype, "rzpPaymentId", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], Transaction.prototype, "paidSuccesOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], Transaction.prototype, "currentBalance", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => service_model_1.Service }),
    __metadata("design:type", Object)
], Transaction.prototype, "service", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => work_order_model_1.WorkOrder }),
    __metadata("design:type", Object)
], Transaction.prototype, "workOrder", void 0);
exports.Transaction = Transaction;
exports.TransactionModel = (0, typegoose_1.getModelForClass)(Transaction, {
    schemaOptions: { timestamps: true },
});
