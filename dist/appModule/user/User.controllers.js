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
exports.addNewAddress = exports.deleteUser = exports.suspendUser = exports.fetchAllUser = exports.deleteFCMToken = exports.updateProfile = exports.isUserExists = exports.editUser = exports.register = void 0;
const User_1 = require("./User");
const auth_middlewares_1 = require("../../utils/generic/auth/auth.middlewares");
const fileUpload_1 = require("../../utils/generic/fileUpload");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
function generateRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
}
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        req.body.referralCode = generateRandomNumber(100000, 999999);
        let user;
        if (req.body.role == User_1.UserRole.CUSTOMER) {
            if (req.body.referredBy) {
                const referredByUser = yield customer_model_1.CustomerModel.findOne({
                    phone: req.body.referredByPhone,
                });
                if (referredByUser) {
                    req.body.referredBy.referredByUserId = referredByUser._id;
                }
                user = yield customer_model_1.CustomerModel.create(Object.assign({}, req.body));
            }
            else {
                user = yield customer_model_1.CustomerModel.create(Object.assign({}, req.body));
            }
        }
        else if (req.body.role == User_1.UserRole.EMPLOYEE) {
            user = yield employee_model_1.EmployeeModel.create(Object.assign({}, req.body));
        }
        else {
            user = yield User_1.UserModel.create(Object.assign({}, req.body));
        }
        return res.status(200).send({
            message: "Success",
            success: true,
            result: user,
            accessToken: yield (0, auth_middlewares_1.createAccessToken)(user._id),
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            error: error,
        });
    }
});
exports.register = register;
const editUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.body;
        let user = yield User_1.UserModel.findByIdAndUpdate({ _id: userId }, Object.assign({}, req.body), { new: true, runValidators: true });
        return res.status(200).send({
            message: "Success",
            success: true,
            result: user,
        });
    }
    catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            error: error,
        });
    }
});
exports.editUser = editUser;
const isUserExists = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userRole } = req.body;
        let user;
        if (userRole == User_1.UserRole.CUSTOMER) {
            user = yield customer_model_1.CustomerModel.findOne({
                phone: String(req.body.phone),
            });
        }
        else {
            user = yield employee_model_1.EmployeeModel.findOne({
                phone: String(req.body.phone),
            });
        }
        if (req.body.fcmToken) {
            if (userRole == User_1.UserRole.CUSTOMER) {
                yield customer_model_1.CustomerModel.findOneAndUpdate({
                    phone: req.body.phone,
                }, { $addToSet: { fcmTokens: req.body.fcmToken } }, { runValidators: true, new: true });
            }
            else {
                yield employee_model_1.EmployeeModel.findOneAndUpdate({
                    phone: req.body.phone,
                }, { $addToSet: { fcmTokens: req.body.fcmToken } }, { runValidators: true, new: true });
            }
        }
        if (!user) {
            return res.status(200).send({
                message: "New User",
                success: true,
            });
        }
        else {
            return res.status(200).send({
                message: "User Already exists",
                success: true,
                result: user,
                accessToken: yield (0, auth_middlewares_1.createAccessToken)(user._id),
            });
        }
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            error: error,
        });
    }
});
exports.isUserExists = isUserExists;
const updateProfile = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (req.files != null) {
            if (Object.keys(req.files).length > 0) {
                for (const key in req.files) {
                    let S3Response;
                    let userImageFileName = `${req.files[key].name}`;
                    let userFileData = req.files[key].data;
                    yield (0, fileUpload_1.uploadToS3Bucket)(userImageFileName, userFileData).then((data) => __awaiter(void 0, void 0, void 0, function* () {
                        S3Response = data;
                    }));
                    req.body.avatar = S3Response.Location;
                }
            }
        }
        if (req.body.currentAddress) {
            req.body.currentAddress = JSON.parse(req.body.currentAddress);
        }
        req.body.updatedAt = Date.now();
        let user;
        if (req.body.userRole == User_1.UserRole.CUSTOMER) {
            user = yield customer_model_1.CustomerModel.findByIdAndUpdate(req.body.user, req.body, {
                new: true,
                runValidators: true,
            });
        }
        else {
            user = yield employee_model_1.EmployeeModel.findByIdAndUpdate(req.body.user, req.body, {
                new: true,
                runValidators: true,
            });
        }
        return res.status(200).json({
            message: "Profile updated successfully",
            success: true,
            result: user,
        });
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            error: error,
        });
    }
});
exports.updateProfile = updateProfile;
const deleteFCMToken = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { userId, fcmToken } = req.body;
        const user = yield User_1.UserModel.findOneAndUpdate({ _id: req.body.user, role: req.body.role }, { $pull: { fcmTokens: fcmToken } }, { new: true, runValidators: true });
        if (user) {
            res.status(200).json({
                message: "Deletd FCM token Successfully",
                success: true,
                result: user,
            });
        }
        else {
            res.status(400).json({
                message: "Failed to delete token",
                success: false,
            });
        }
    }
    catch (e) {
        res.status(400).json({
            message: "Failed to delete token",
            success: false,
        });
    }
});
exports.deleteFCMToken = deleteFCMToken;
const fetchAllUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const user = yield User_1.UserModel.find({
            isDeleted: false,
        });
        return res.status(200).json({
            message: "User fetched successfully",
            result: user,
            success: true,
        });
    }
    catch (e) {
        return res.status(400).json({
            message: "Not able to fetch User",
            success: false,
        });
    }
});
exports.fetchAllUser = fetchAllUser;
const suspendUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId, action } = req.body;
        yield User_1.UserModel.findByIdAndUpdate({ _id: userId }, { isActive: action }, { new: true, runValidators: true });
        return res.status(200).send({
            success: true,
        });
    }
    catch (error) {
        return res.status(400).send({
            success: false,
        });
    }
});
exports.suspendUser = suspendUser;
const deleteUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.body;
        yield User_1.UserModel.findByIdAndUpdate({ _id: userId }, { isDeleted: true, isActive: false }, { new: true, runValidators: true });
        return res.status(200).send({
            success: true,
        });
    }
    catch (error) {
        return res.status(400).send({
            success: false,
        });
    }
});
exports.deleteUser = deleteUser;
const addNewAddress = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    let { user, update } = req.body;
    if (update)
        update = JSON.parse(update);
    try {
        req.body.address = JSON.parse(req.body.address);
        let updatedCustomer;
        if (update) {
            updatedCustomer = yield customer_model_1.CustomerModel.findOneAndUpdate({ _id: user, "addresses.index": req.body.address['index'] }, { "addresses.$": req.body.address }, { new: true, runValidators: true });
            if (updatedCustomer && updatedCustomer.currentAddress != undefined && updatedCustomer.currentAddress['index'] == req.body.address['index']) {
                updatedCustomer = yield customer_model_1.CustomerModel.findOneAndUpdate({ _id: user }, { currentAddress: req.body.address }, { new: true, runValidators: true });
            }
        }
        else {
            updatedCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, { $push: { addresses: req.body.address } }, { new: true, runValidators: true });
        }
        if (updatedCustomer) {
            return res.status(200).send({
                success: true,
                result: updatedCustomer,
                message: `Address ${update ? 'updated' : 'added'}  successfully`
            });
        }
        else {
            return res.status(400).send({
                success: false,
                message: `Failed to ${update ? 'update' : 'add'} address`
            });
        }
    }
    catch (error) {
        return res.status(400).send({
            success: false,
            error: error,
            message: `Failed to ${update ? 'update' : 'add'} address`
        });
    }
});
exports.addNewAddress = addNewAddress;
