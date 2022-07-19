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
exports.getAdminDetails = exports.verifyAdminUser = exports.registerAdmin = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const adminAuth_1 = require("./adminAuth");
const registerAdmin = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield adminAuth_1.AdminAuthUserModel.create(Object.assign({}, req.body));
        return res.status(200).send({
            success: true,
            result: user,
            accessToken: yield createAccessToken(user),
        });
    }
    catch (error) {
        return res.status(400).send({
            success: false,
            error: error,
        });
    }
});
exports.registerAdmin = registerAdmin;
const createAccessToken = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    let token = (0, jsonwebtoken_1.sign)({ userId: userId, type: "ADMIN" }, process.env.ACCESS_TOKEN_SECRET, {
        expiresIn: "180d",
    });
    return token;
});
const verifyAdminUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let user;
    try {
        user = yield adminAuth_1.AdminAuthUserModel.findOne({
            email: req.body.email,
            password: req.body.password,
        });
        if (!user) {
            return res.status(200).send({
                message: "Invalid User",
                type: false,
            });
        }
        else {
            const userId = user._id;
            return res.status(200).send({
                message: "Valid User",
                type: true,
                result: user,
                accessToken: yield createAccessToken(userId),
            });
        }
    }
    catch (error) {
        throw new Error(error);
    }
});
exports.verifyAdminUser = verifyAdminUser;
const getAdminDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let user;
    try {
        user = yield adminAuth_1.AdminAuthUserModel.findOne({ _id: req.body.userId });
        if (!user) {
            return res.status(200).send({
                message: "Invalid User",
                type: false,
            });
        }
        else {
            return res.status(200).send({
                message: "Valid User",
                type: true,
                result: user,
            });
        }
    }
    catch (error) {
        throw new Error(error);
    }
});
exports.getAdminDetails = getAdminDetails;
