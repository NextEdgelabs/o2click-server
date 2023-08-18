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
exports.fetchFaqById = exports.deleteFaq = exports.addEditFaq = exports.fetchAllFaq = void 0;
const faq_model_1 = require("./faq.model");
const fetchAllFaq = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let faq = yield faq_model_1.FaqModel.find().sort({ createdAt: -1 });
        res.status(200).send({
            success: true,
            result: faq,
        });
    }
    catch (error) {
        res.status(500).send({
            success: false,
        });
    }
});
exports.fetchAllFaq = fetchAllFaq;
const addEditFaq = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let faq;
        let { faqId = 0, question, answer } = req.body;
        let query = {
            question,
            answer,
        };
        if (faqId == 0) {
            faq = yield faq_model_1.FaqModel.create(Object.assign({}, query));
        }
        else {
            faq = yield faq_model_1.FaqModel.findByIdAndUpdate(faqId, query, {
                new: true,
                runValidators: true,
            });
        }
        return res.status(200).json({
            success: true,
            result: faq,
        });
    }
    catch (error) {
        return res.status(400).json({ success: false, error: error.message });
    }
});
exports.addEditFaq = addEditFaq;
const deleteFaq = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const faq = yield faq_model_1.FaqModel.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
        if (faq) {
            return res.status(200).send({
                message: "Faq deleted successfully",
                success: true,
                result: faq,
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Failed to update faq",
            });
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            message: "Failed to update the faq",
            error: error,
        });
    }
});
exports.deleteFaq = deleteFaq;
const fetchFaqById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        const faq = yield faq_model_1.FaqModel.findById(id);
        if (faq) {
            return res.status(200).send({
                message: "",
                success: true,
                result: faq,
            });
        }
        else {
            return res.status(200).send({
                success: false,
            });
        }
    }
    catch (err) {
        return res.status(400).send({
            success: false,
            error: err,
        });
    }
});
exports.fetchFaqById = fetchFaqById;
