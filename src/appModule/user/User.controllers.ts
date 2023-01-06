import { Response, Request, NextFunction } from "express";
import { UserModel } from "./User";
import { createAccessToken, createAccessTokenForEmployee } from "../../utils/generic/auth/auth.middlewares";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { CustomerModel } from "../customerModule/customer.model";
import { EmployeeModel, EmployeeType } from "../employeeModule/employee.model";
import { NotificationType } from "../notificationModule/notification";
import { sendPushNotification, createNotification } from "../notificationModule/notification.controller";
import { UserRole } from "../chatModule/message.model";


function generateRandomNumber(min: any, max: any) {
  return Math.floor(Math.random() * (max - min) + min);
}

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    req.body.referralCode = generateRandomNumber(100000, 999999);
    let user;
    if (req.body.role == UserRole.CUSTOMER) {
      // if (req.body.referredBy) {
      //   const referredByUser = await CustomerModel.findOne({
      //     phone: req.body.referredByPhone,
      //   });
      //   if (referredByUser) {
      //     req.body.referredBy.referredByUserId = referredByUser._id;
      //   }
      //   user = await CustomerModel.create({
      //     ...req.body,
      //   });
      // }

      // else {
      user = await CustomerModel.create({
        ...req.body,
      });

      if (user && req.body.fcmToken) {
        const updatedCustomer = CustomerModel.findByIdAndUpdate(user._id, { $addToSet: { fcmTokens: req.body.fcmToken } });
      }
      // }
    } else if (req.body.role == UserRole.EMPLOYEE) {
      user = await EmployeeModel.create({
        ...req.body,
      });

      if (user && req.body.fcmToken) {
        const updatedEmployee = EmployeeModel.findByIdAndUpdate(user._id, { $addToSet: { fcmTokens: req.body.fcmToken } });
      }

    } else {
      user = await UserModel.create({
        ...req.body,
      });
    }
    return res.status(200).send({
      message: "Success",
      success: true,
      result: user,
      accessToken: req.body.role == UserRole.CUSTOMER ? await createAccessToken(user._id)
        : await createAccessTokenForEmployee(user._id),
    });
  } catch (error) {
    console.log(error);
    return res.status(200).send({
      success: false,
      error: error,
    });
  }
};
export const editUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.body;
    let user = await UserModel.findByIdAndUpdate(
      { _id: userId },
      { ...req.body },
      { new: true, runValidators: true }
    );
    return res.status(200).send({
      message: "Success",
      success: true,
      result: user,
    });
  } catch (error) {
    console.log(error);
    return res.status(200).send({
      success: false,
      error: error,
    });
  }
};

export const isUserExists = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userRole } = req.body;
    let user;
    if (userRole == UserRole.CUSTOMER) {
      user = await CustomerModel.findOne({
        phone: String(req.body.phone),
      });
    } else {
      user = await EmployeeModel.findOne({
        phone: String(req.body.phone),
        employeeType: EmployeeType.EMPLOYEE
      });
    }

    if (req.body.fcmToken) {
      if (userRole == UserRole.CUSTOMER) {
        await CustomerModel.findOneAndUpdate(
          {
            phone: req.body.phone,
          },
          { $addToSet: { fcmTokens: req.body.fcmToken } },
          { runValidators: true, new: true }
        );
      } else {
        await EmployeeModel.findOneAndUpdate(
          {
            phone: req.body.phone,
            employeeType: EmployeeType.EMPLOYEE
          },
          { $addToSet: { fcmTokens: req.body.fcmToken } },
          { runValidators: true, new: true }
        );
      }
    }
    if (!user) {
      return res.status(200).send({
        message: "New User",
        success: true,
      });

    } else {
      // let notificationDetails = {
      //   notification: { title: `Welcome to O2 Click ${user.fullName}` },
      //   fcmTokens: user.fcmTokens,
      //   data: {
      //     featureId: user._id,
      //     type: NotificationType.SIGNUP,
      //   },
      //   featureId: user._id,
      //   notificationData: {
      //     // "customerName": customer.fullName,
      //     // "loanType": updatedNewLoan.loanType,
      //     // "loanAmount": updatedNewLoan.loanAmount,
      //     // "startDate": updatedNewLoan.startDate,
      //     // "closeDate": updatedNewLoan.closedDate,
      //     // "loanStatus": updatedNewLoan.status,
      //     // "totalDays": updatedNewLoan.totalDays
      //   },
      //   title: `Welcome to O2 Click ${user.fullName}`,
      //   remarks: "",
      //   employee: user._id,
      //   thumbnail: "",
      //   notificationtype: NotificationType.SIGNUP
      // };

      // sendPushNotification(notificationDetails);
      // createNotification(notificationDetails);

      return res.status(200).send({
        message: "User Already exists",
        success: true,
        result: user,
        accessToken: userRole == UserRole.CUSTOMER ? await createAccessToken(user._id)
          : await createAccessTokenForEmployee(user._id),
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      error: error,
    });
  }
};

export const updateProfile = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    if (req.files != null) {
      if (Object.keys(req.files).length > 0) {
        for (const key in req.files) {
          let S3Response: any;

          let userImageFileName = `${req.files[key].name}`;
          let userFileData = req.files[key].data;
          await uploadToS3Bucket(userImageFileName, userFileData).then(
            async (data) => {
              S3Response = data;
            }
          );
          req.body.avatar = S3Response.Location;
        }
      }
    }
    if (req.body.currentAddress) {
      req.body.currentAddress = JSON.parse(req.body.currentAddress);
    }
    req.body.updatedAt = Date.now();
    let user;
    if (req.body.userRole == UserRole.CUSTOMER) {
      user = await CustomerModel.findByIdAndUpdate(req.body.user, req.body, {
        new: true,
        runValidators: true,
      });
    } else {
      user = await EmployeeModel.findByIdAndUpdate(req.body.user, req.body, {
        new: true,
        runValidators: true,
      });
    }

    return res.status(200).json({
      message: "profileUpdatedSuccessfully",
      success: true,
      result: user,
    });

  } catch (error) {
    return res.status(200).send({
      success: false,
      error: error,
      message: "failedToUpdateProfile",
    });
  }
};

export const deleteFCMToken = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    let { userRole, fcmToken } = req.body;

    let user;

    if (userRole == UserRole.CUSTOMER) {
      user = await CustomerModel.findOneAndUpdate(
        { _id: req.body.user },
        { $pull: { fcmTokens: fcmToken } },
        { new: true, runValidators: true }
      );
    } else {
      user = await EmployeeModel.findOneAndUpdate(
        { _id: req.body.user },
        { $pull: { fcmTokens: fcmToken } },
        { new: true, runValidators: true }
      );
    }

    if (user) {
      res.status(200).json({
        message: "Deletd FCM token Successfully",
        success: true,
        result: user,
      });
    } else {
      res.status(400).json({
        message: "Failed to delete token",
        success: false,
      });
    }
  } catch (e) {
    res.status(400).json({
      message: "Failed to delete token",
      success: false,
    });
  }
};
export const fetchAllUser = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await UserModel.find({
      isDeleted: false,
    });

    return res.status(200).json({
      message: "User fetched successfully",
      result: user,
      success: true,
    });
  } catch (e) {
    return res.status(400).json({
      message: "Not able to fetch User",
      success: false,
    });
  }
};
export const suspendUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId, action } = req.body;

    await UserModel.findByIdAndUpdate(
      { _id: userId },
      { isActive: action },
      { new: true, runValidators: true }
    );
    return res.status(200).send({
      success: true,
    });
  } catch (error) {
    return res.status(400).send({
      success: false,
    });
  }
};


export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { userId } = req.body;

    await UserModel.findByIdAndUpdate(
      { _id: userId },
      { isDeleted: true, isActive: false },
      { new: true, runValidators: true }
    );
    return res.status(200).send({
      success: true,
    });
  } catch (error) {
    return res.status(400).send({
      success: false,
    });
  }
};


export const changeNumberAndSave = async (req: Request, res: Response) => {
  try {
    const { user, phone } = req.body;

    const updatedUser = await CustomerModel.findByIdAndUpdate(
      user,
      { phone: phone },
      { new: true, runValidators: true }
    );

    if (updatedUser) {
      return res.status(200).send({
        success: true,
        result: updatedUser,
        message: 'Number updated successfully',
      });

    } else {
      return res.status(200).send({
        success: false,
        message: 'Failed to change number',
      });
    }

  } catch (error) {
    return res.status(400).send({
      success: false,
      message: 'Failed to change number',
    });
  }
};

export const manageAddress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let { user, setDefault, deleteAddress } = req.body;
  let address;
  // if (update) update = JSON.parse(update);
  try {


    let updatedCustomer;
    if (!setDefault && !deleteAddress) address = JSON.parse(req.body.address);

    if (deleteAddress) {

      updatedCustomer = await CustomerModel.findByIdAndUpdate(
        user,
        {
          $pull: { addresses: { _id: req.body.addressId } }

        },
        { new: true, runValidators: true });


    } else if (setDefault) {

      updatedCustomer = await CustomerModel.findByIdAndUpdate(
        user,
        {
          "addresses.$[].isDefault": false
        },
        { new: true, runValidators: true }

      );

      updatedCustomer = await CustomerModel.findOneAndUpdate(
        { _id: user, "addresses._id": req.body.addressId },
        {
          "addresses.$.isDefault": true
        },
        { new: true, runValidators: true }

      );

    } else if (address['id'] != '') {
      updatedCustomer = await CustomerModel.findOneAndUpdate(
        { _id: user, "addresses._id": address.id },
        {
          "addresses.$.isDefault": address.isDefault,
          "addresses.$.city": address.city,
          "addresses.$.residence": address.residence,
          "addresses.$.area": address.area,
          "addresses.$.state": address.state,
          "addresses.$.type": address.type,
          "addresses.$.pincode": address.pincode,
          "addresses.$.landmark": (address.landmark) ? address.landmark : '',

        },
        { new: true, runValidators: true }
      );

    } else {

      updatedCustomer = await CustomerModel.findByIdAndUpdate(
        user,
        { $push: { addresses: address } },
        { new: true, runValidators: true }
      );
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

    } else if (deleteAddress) {

      return res.status(400).send({
        success: false,
        message: 'Failed to delete selected address.',
      });

    } else {
      return res.status(400).send({
        success: false,
        message: setDefault ? 'Failed to set address on default.' : `Failed to ${address['id'] != '' ? 'update' : 'add'} address`
      });
    }

  } catch (error) {

    if (deleteAddress) {
      return res.status(400).send({
        success: false,
        message: 'Failed to delete selected address.',
      });

    } else {
      return res.status(400).send({
        success: false,
        error: error,
        message: setDefault ? 'Failed to set address on default.' : `Failed to ${req.body.address['id'] != '' ? 'update' : 'add'} address`
      });
    }
  }
};
function a(a: any, arg1: string) {
  throw new Error("Function not implemented.");
}
