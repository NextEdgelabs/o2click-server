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
exports.ServiceRequestModel = exports.ServiceRequest = exports.TransactionStatus = exports.ServiceStatus = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const mongodb_1 = require("mongodb");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const User_1 = require("../user/User");
const service_model_1 = require("./service.model");
var ServiceStatus;
(function (ServiceStatus) {
    ServiceStatus["PENDING"] = "Pending";
    ServiceStatus["STUCK"] = "Stuck";
    ServiceStatus["INPROGRESS"] = "Inprogress";
    ServiceStatus["COMPLETED"] = "Completed";
    ServiceStatus["CANCELLED"] = "Cancelled";
})(ServiceStatus = exports.ServiceStatus || (exports.ServiceStatus = {}));
var TransactionStatus;
(function (TransactionStatus) {
    TransactionStatus["SUCCESS"] = "Success";
    TransactionStatus["PENDING"] = "Pending";
    TransactionStatus["FAILED"] = "Failed";
    TransactionStatus["REFUND"] = "Refund";
})(TransactionStatus = exports.TransactionStatus || (exports.TransactionStatus = {}));
class ServiceRequest {
}
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], ServiceRequest.prototype, "query", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], ServiceRequest.prototype, "instructions", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], ServiceRequest.prototype, "documents", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], ServiceRequest.prototype, "audioNotes", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: ServiceStatus, default: ServiceStatus.PENDING }),
    __metadata("design:type", String)
], ServiceRequest.prototype, "customerServiceStatus", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: ServiceStatus, default: ServiceStatus.PENDING }),
    __metadata("design:type", String)
], ServiceRequest.prototype, "employeeServiceStatus", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], ServiceRequest.prototype, "transactionId", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: TransactionStatus, default: TransactionStatus.PENDING }),
    __metadata("design:type", String)
], ServiceRequest.prototype, "transactionStatus", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], ServiceRequest.prototype, "rzpOrderId", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => customer_model_1.Customer }),
    __metadata("design:type", Object)
], ServiceRequest.prototype, "customer", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], ServiceRequest.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => User_1.User }),
    __metadata("design:type", Object)
], ServiceRequest.prototype, "admin", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => service_model_1.Service }),
    __metadata("design:type", Object)
], ServiceRequest.prototype, "service", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], ServiceRequest.prototype, "customerDueDate", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], ServiceRequest.prototype, "employeeDueDate", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], ServiceRequest.prototype, "completedOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Date)
], ServiceRequest.prototype, "cancelledOn", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Number)
], ServiceRequest.prototype, "amount", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], ServiceRequest.prototype, "invoice", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", mongodb_1.ObjectId)
], ServiceRequest.prototype, "chatRoomId", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Object)
], ServiceRequest.prototype, "feedback", void 0);
exports.ServiceRequest = ServiceRequest;
exports.ServiceRequestModel = (0, typegoose_1.getModelForClass)(ServiceRequest, {
    schemaOptions: { timestamps: true },
});
