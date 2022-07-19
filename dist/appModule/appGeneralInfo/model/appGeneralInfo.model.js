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
exports.AppGeneralInfoModel = exports.APPGENERALINFO = exports.AppGeneralInfoState = void 0;
const typegoose_1 = require("@typegoose/typegoose");
var AppGeneralInfoState;
(function (AppGeneralInfoState) {
    AppGeneralInfoState["ABOUTUS"] = "ABOUTUS";
    AppGeneralInfoState["GUIDELINES"] = "GUIDELINES";
    AppGeneralInfoState["TERMSANDCONDITION"] = "TERMSANDCONDITION";
    AppGeneralInfoState["PRIVACYPOLICY"] = "PRIVACPOLICY";
})(AppGeneralInfoState = exports.AppGeneralInfoState || (exports.AppGeneralInfoState = {}));
class APPGENERALINFO {
}
__decorate([
    (0, typegoose_1.prop)(),
    __metadata("design:type", String)
], APPGENERALINFO.prototype, "content", void 0);
__decorate([
    (0, typegoose_1.prop)({ enum: AppGeneralInfoState }),
    __metadata("design:type", String)
], APPGENERALINFO.prototype, "state", void 0);
exports.APPGENERALINFO = APPGENERALINFO;
exports.AppGeneralInfoModel = (0, typegoose_1.getModelForClass)(APPGENERALINFO, {
    schemaOptions: { timestamps: true },
});
