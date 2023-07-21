"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaqRoutes = void 0;
const express_1 = __importDefault(require("express"));
const verify_jwt_token_1 = require("../../utils/middleware/verify-jwt-token");
const faq_controller_1 = require("./faq.controller");
exports.FaqRoutes = express_1.default.Router();
exports.FaqRoutes.post("/addEditFaq", verify_jwt_token_1.verifyJwtToken, faq_controller_1.addEditFaq);
exports.FaqRoutes.post("/fetchAllFaq", faq_controller_1.fetchAllFaq);
exports.FaqRoutes.get("/fetchFaqById/:id", faq_controller_1.fetchFaqById);
exports.FaqRoutes.get("/deleteFaq/:id", faq_controller_1.deleteFaq);
