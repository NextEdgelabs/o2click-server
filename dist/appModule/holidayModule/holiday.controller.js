"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.removeHoliday = exports.createHolidays = void 0;
const holiday_model_1 = require("./holiday.model");
const createHolidays = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const newHoildays = yield holiday_model_1.HolidayModel.insertMany(req.body);
        if (newHoildays) {
            return res.status(200).send({
                message: "Holidays created successfully",
                success: true,
                result: newHoildays,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to create holidays"
            });
        }
    }
    catch (e) {
        return res.status(200).send({
            success: false,
            message: "Failed to create holidays",
            error: e,
        });
    }
});
exports.createHolidays = createHolidays;
const removeHoliday = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { holiday_id } = req.body;
        const removedHoliday = yield holiday_model_1.HolidayModel.findByIdAndRemove(holiday_id);
        if (removedHoliday) {
            return res.status(200).send({
                message: "Holiday removed successfully",
                success: true,
                result: removedHoliday,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to remove holiday"
            });
        }
    }
    catch (e) {
        return res.status(200).send({
            success: false,
            message: "Failed to remove holiday",
            error: e,
        });
    }
});
exports.removeHoliday = removeHoliday;
