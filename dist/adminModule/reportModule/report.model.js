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
exports.ReportModel = exports.Report = exports.ReportType = exports.ReportStatus = void 0;
const typegoose_1 = require("@typegoose/typegoose");
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
var ReportStatus;
(function (ReportStatus) {
    ReportStatus["SUCCESS"] = "SUCCESS";
    ReportStatus["FAILED"] = "FAILED";
    ReportStatus["GENERATING"] = "GENERATING";
})(ReportStatus = exports.ReportStatus || (exports.ReportStatus = {}));
var ReportType;
(function (ReportType) {
    ReportType["Employee"] = "Employee";
})(ReportType = exports.ReportType || (exports.ReportType = {}));
class Report {
}
__decorate([
    (0, typegoose_1.prop)({ enum: ReportStatus }),
    __metadata("design:type", String)
], Report.prototype, "status", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: ReportType }),
    __metadata("design:type", String)
], Report.prototype, "type", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Report.prototype, "fileName", void 0);
__decorate([
    (0, typegoose_1.prop)({ ref: () => employee_model_1.Employee }),
    __metadata("design:type", Object)
], Report.prototype, "employee", void 0);
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], Report.prototype, "fileLink", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Date)
], Report.prototype, "startedAt", void 0);
__decorate([
    (0, typegoose_1.prop)({}),
    __metadata("design:type", Date)
], Report.prototype, "endedAt", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: true }),
    __metadata("design:type", Boolean)
], Report.prototype, "isActive", void 0);
__decorate([
    (0, typegoose_1.prop)({ default: false }),
    __metadata("design:type", Boolean)
], Report.prototype, "isDeleted", void 0);
exports.Report = Report;
exports.ReportModel = (0, typegoose_1.getModelForClass)(Report, {
    schemaOptions: { timestamps: true },
});
