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
exports.EmployeeModel = exports.Employee = exports.EmployeeType = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const User_1 = require("../user/User");
const service_model_1 = require("../serviceModule/service.model");
var EmployeeType;
(function (EmployeeType) {
    EmployeeType["ADMIN"] = "Admin";
    EmployeeType["MANAGER"] = "Manager";
    EmployeeType["EMPLOYEE"] = "Employee";
})(EmployeeType = exports.EmployeeType || (exports.EmployeeType = {}));
class Employee extends User_1.User {
}
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], Employee.prototype, "completedCount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], Employee.prototype, "failedCount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], Employee.prototype, "assignedCount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], Employee.prototype, "overdueCount", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: 0 }),
    __metadata("design:type", Number)
], Employee.prototype, "totalEarnedMoney", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "bankName", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "accountHolderName", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "accountNumber", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "IFSCCode", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "upiId", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", String)
], Employee.prototype, "empAddress", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", Array)
], Employee.prototype, "accessControlList", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: EmployeeType }),
    __metadata("design:type", String)
], Employee.prototype, "employeeType", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => service_model_1.Service }),
    __metadata("design:type", Array)
], Employee.prototype, "service", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Employee.prototype, "imageUrl", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: new Date() }),
    __metadata("design:type", Date)
], Employee.prototype, "lastActiveTime", void 0);
exports.Employee = Employee;
exports.EmployeeModel = (0, typegoose_1.getModelForClass)(Employee, {
    schemaOptions: { timestamps: true },
});
