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
exports.WorkOrderModel = exports.WorkOrder = exports.TransactionMedium = exports.TransactionStatus = exports.ServiceStatus = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const mongodb_1 = require("mongodb");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const final_response_model_1 = require("./final.response.model");
const service_model_1 = require("./service.model");
var ServiceStatus;
(function (ServiceStatus) {
    ServiceStatus["PENDING"] = "Pending";
    ServiceStatus["ASSIGNED"] = "Assigned";
    ServiceStatus["STUCK"] = "Stuck";
    ServiceStatus["INPROGRESS"] = "Inprogress";
    ServiceStatus["COMPLETED"] = "Completed";
    ServiceStatus["CANCELLED"] = "Cancelled";
    ServiceStatus["REJECTED"] = "Rejected";
})(ServiceStatus = exports.ServiceStatus || (exports.ServiceStatus = {}));
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["SUCCESS"] = "Success";
    TransactionStatus["PENDING"] = "Pending";
    TransactionStatus["FAILED"] = "Failed";
    TransactionStatus["REFUNDINITIATED"] = "Refund Initiated";
    TransactionStatus["REFUNDPROCESSING"] = "Refund Processing";
    TransactionStatus["REFUNDCOMPLETED"] = "Refund Completed";
})(TransactionStatus = exports.TransactionStatus || (exports.TransactionStatus = {}));
var TransactionMedium;
(function (TransactionMedium) {
    TransactionMedium["WALLET"] = "Wallet";
    TransactionMedium["CASH"] = "Cash";
    TransactionMedium["HYRBID"] = "Hybrid";
})(TransactionMedium = exports.TransactionMedium || (exports.TransactionMedium = {}));
class WorkOrder {
}
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], WorkOrder.prototype, "query", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], WorkOrder.prototype, "instructions", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], WorkOrder.prototype, "documents", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], WorkOrder.prototype, "audioNotes", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", final_response_model_1.FinalResponse)
], WorkOrder.prototype, "finalResponse", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: ServiceStatus, default: ServiceStatus.PENDING }),
    __metadata("design:type", String)
], WorkOrder.prototype, "customerServiceStatus", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: ServiceStatus, default: ServiceStatus.PENDING }),
    __metadata("design:type", String)
], WorkOrder.prototype, "employeeServiceStatus", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], WorkOrder.prototype, "transactionId", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionStatus, default: TransactionStatus.PENDING }),
    __metadata("design:type", String)
], WorkOrder.prototype, "transactionStatus", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionMedium }),
    __metadata("design:type", String)
], WorkOrder.prototype, "transactionMedium", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], WorkOrder.prototype, "rzpOrderId", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => customer_model_1.Customer }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "customer", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], WorkOrder.prototype, "address", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "manager", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => service_model_1.Service }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "service", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WorkOrder.prototype, "customerDueDate", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WorkOrder.prototype, "employeeDueDate", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WorkOrder.prototype, "completedOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WorkOrder.prototype, "cancelledOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], WorkOrder.prototype, "totalAmount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "walletAmount", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Number)
], WorkOrder.prototype, "cashAmount", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], WorkOrder.prototype, "employeeCut", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "employeeCutSettled", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], WorkOrder.prototype, "invoice", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], WorkOrder.prototype, "chatRoomId", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "isUrgent", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "isOverDue", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], WorkOrder.prototype, "refundedOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], WorkOrder.prototype, "refundData", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], WorkOrder.prototype, "feedback", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "wasInstantCashback", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "cashbackGiven", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "cashbackAmount", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], WorkOrder.prototype, "stuckReason", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], WorkOrder.prototype, "price", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionStatus }),
    __metadata("design:type", String)
], WorkOrder.prototype, "convertToExpressTransactionStatus", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], WorkOrder.prototype, "conversionTotalAmount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "conversionWalletAmount", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Number)
], WorkOrder.prototype, "conversionCashAmount", void 0);
exports.WorkOrder = WorkOrder;
exports.WorkOrderModel = (0, typegoose_1.getModelForClass)(WorkOrder, {
    schemaOptions: { timestamps: true },
});
