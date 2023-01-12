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
exports.manageAddress = exports.changeNumberAndSave = exports.deleteUser = exports.suspendUser = exports.fetchAllUser = exports.deleteFCMToken = exports.updateProfile = exports.isUserExists = exports.editUser = exports.register = void 0;
const User_1 = require("./User");
const auth_middlewares_1 = require("../../utils/generic/auth/auth.middlewares");
const fileUpload_1 = require("../../utils/generic/fileUpload");
const customer_model_1 = require("../customerModule/customer.model");
const employee_model_1 = require("../employeeModule/employee.model");
const message_model_1 = require("../chatModule/message.model");
function generateRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min) + min);
}
const register = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        req.body.referralCode = generateRandomNumber(100000, 999999);
        let user;
        if (req.body.role == message_model_1.UserRole.CUSTOMER) {
            user = yield customer_model_1.CustomerModel.create(Object.assign({}, req.body));
            if (user && req.body.fcmToken) {
                const updatedCustomer = customer_model_1.CustomerModel.findByIdAndUpdate(user._id, { $addToSet: { fcmTokens: req.body.fcmToken } });
            }
        }
        else if (req.body.role == message_model_1.UserRole.EMPLOYEE) {
            user = yield employee_model_1.EmployeeModel.create(Object.assign({}, req.body));
            if (user && req.body.fcmToken) {
                const updatedEmployee = employee_model_1.EmployeeModel.findByIdAndUpdate(user._id, { $addToSet: { fcmTokens: req.body.fcmToken } });
            }
        }
        else {
            user = yield User_1.UserModel.create(Object.assign({}, req.body));
        }
        return res.status(200).send({
            message: "Success",
            success: true,
            result: user,
            accessToken: req.body.role == message_model_1.UserRole.CUSTOMER ? yield (0, auth_middlewares_1.createAccessToken)(user._id)
                : yield (0, auth_middlewares_1.createAccessTokenForEmployee)(user._id),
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
        if (userRole == message_model_1.UserRole.CUSTOMER) {
            user = yield customer_model_1.CustomerModel.findOne({
                phone: String(req.body.phone),
            });
        }
        else {
            user = yield employee_model_1.EmployeeModel.findOne({
                phone: String(req.body.phone),
                employeeType: employee_model_1.EmployeeType.EMPLOYEE
            });
        }
        if (req.body.fcmToken) {
            if (userRole == message_model_1.UserRole.CUSTOMER) {
                yield customer_model_1.CustomerModel.findOneAndUpdate({
                    phone: req.body.phone,
                }, { $addToSet: { fcmTokens: req.body.fcmToken } }, { runValidators: true, new: true });
            }
            else {
                yield employee_model_1.EmployeeModel.findOneAndUpdate({
                    phone: req.body.phone,
                    employeeType: employee_model_1.EmployeeType.EMPLOYEE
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
                accessToken: userRole == message_model_1.UserRole.CUSTOMER ? yield (0, auth_middlewares_1.createAccessToken)(user._id)
                    : yield (0, auth_middlewares_1.createAccessTokenForEmployee)(user._id),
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
        if (req.body.userRole == message_model_1.UserRole.CUSTOMER) {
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
            message: "profileUpdatedSuccessfully",
            success: true,
            result: user,
        });
    }
    catch (error) {
        return res.status(200).send({
            success: false,
            error: error,
            message: "failedToUpdateProfile",
        });
    }
});
exports.updateProfile = updateProfile;
const deleteFCMToken = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { userRole, fcmToken } = req.body;
        let user;
        if (userRole == message_model_1.UserRole.CUSTOMER) {
            user = yield customer_model_1.CustomerModel.findOneAndUpdate({ _id: req.body.user }, { $pull: { fcmTokens: fcmToken } }, { new: true, runValidators: true });
        }
        else {
            user = yield employee_model_1.EmployeeModel.findOneAndUpdate({ _id: req.body.user }, { $pull: { fcmTokens: fcmToken } }, { new: true, runValidators: true });
        }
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
const changeNumberAndSave = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { user, phone } = req.body;
        const updatedUser = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, { phone: phone }, { new: true, runValidators: true });
        if (updatedUser) {
            return res.status(200).send({
                success: true,
                result: updatedUser,
                message: 'Number updated successfully',
            });
        }
        else {
            return res.status(200).send({
                success: false,
                message: 'Failed to change number',
            });
        }
    }
    catch (error) {
        return res.status(400).send({
            success: false,
            message: 'Failed to change number',
        });
    }
});
exports.changeNumberAndSave = changeNumberAndSave;
const manageAddress = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    let { user, setDefault, deleteAddress } = req.body;
    let address;
    try {
        let updatedCustomer;
        if (!setDefault && !deleteAddress)
            address = JSON.parse(req.body.address);
        if (deleteAddress) {
            updatedCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, {
                $pull: { addresses: { _id: req.body.addressId } }
            }, { new: true, runValidators: true });
        }
        else if (setDefault) {
            updatedCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, {
                "addresses.$[].isDefault": false
            }, { new: true, runValidators: true });
            updatedCustomer = yield customer_model_1.CustomerModel.findOneAndUpdate({ _id: user, "addresses._id": req.body.addressId }, {
                "addresses.$.isDefault": true
            }, { new: true, runValidators: true });
        }
        else if (address['id'] != '') {
            updatedCustomer = yield customer_model_1.CustomerModel.findOneAndUpdate({ _id: user, "addresses._id": address.id }, {
                "addresses.$.isDefault": address.isDefault,
                "addresses.$.city": address.city,
                "addresses.$.residence": address.residence,
                "addresses.$.area": address.area,
                "addresses.$.state": address.state,
                "addresses.$.type": address.type,
                "addresses.$.pincode": address.pincode,
                "addresses.$.landmark": (address.landmark) ? address.landmark : '',
            }, { new: true, runValidators: true });
        }
        else {
            updatedCustomer = yield customer_model_1.CustomerModel.findByIdAndUpdate(user, { $push: { addresses: address } }, { new: true, runValidators: true });
        }
        if (updatedCustomer && deleteAddress) {
            return res.status(200).send({
                success: true,
                result: updatedCustomer,
                message: 'Address deleted successfully',
            });
        }
        else if (updatedCustomer) {
            return res.status(200).send({
                success: true,
                result: updatedCustomer,
                message: setDefault ? 'Address set to default' : `Address ${address['id'] != '' ? 'updated' : 'added'}  successfully`,
            });
        }
        else if (deleteAddress) {
            return res.status(400).send({
                success: false,
                message: 'Failed to delete selected address.',
            });
        }
        else {
            return res.status(400).send({
                success: false,
                message: setDefault ? 'Failed to set address on default.' : `Failed to ${address['id'] != '' ? 'update' : 'add'} address`
            });
        }
    }
    catch (error) {
        if (deleteAddress) {
            return res.status(400).send({
                success: false,
                message: 'Failed to delete selected address.',
            });
        }
        else {
            return res.status(400).send({
                success: false,
                error: error,
                message: setDefault ? 'Failed to set address on default.' : `Failed to ${req.body.address['id'] != '' ? 'update' : 'add'} address`
            });
        }
    }
});
exports.manageAddress = manageAddress;
function a(a, arg1) {
    throw new Error("Function not implemented.");
}
