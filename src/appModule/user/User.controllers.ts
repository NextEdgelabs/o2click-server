import { Response, Request, NextFunction } from "express";
import { UserModel, UserRole } from "./User";
import { createAccessToken } from "../../utils/generic/auth/auth.middlewares";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { CustomerModel } from "../customerModule/customer.model";
import { EmployeeModel } from "../employeeModule/employee.model";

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
      if (req.body.referredBy) {
        const referredByUser = await CustomerModel.findOne({
          phone: req.body.referredByPhone,
        });
        if (referredByUser) {
          req.body.referredBy.referredByUserId = referredByUser._id;
        }
        user = await CustomerModel.create({
          ...req.body,
        });
      }

      else {
        user = await CustomerModel.create({
          ...req.body,
        });
      }
    } else if (req.body.role == UserRole.EMPLOYEE) {
      user = await EmployeeModel.create({
        ...req.body,
      });
    } else {
      user = await UserModel.create({
        ...req.body,
      });
    }
    return res.status(200).send({
      message: "Success",
      success: true,
      result: user,
      accessToken: await createAccessToken(user._id),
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
      return res.status(200).send({
        message: "User Already exists",
        success: true,
        result: user,
        accessToken: await createAccessToken(user._id),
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
      message: "Profile updated successfully",
      success: true,
      result: user,
    });
  } catch (error) {
    return res.status(200).send({
      success: false,
      error: error,
    });
  }
};

export const deleteFCMToken = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    let { userId, fcmToken } = req.body;

    const user = await UserModel.findOneAndUpdate(
      { _id: req.body.user, role: req.body.role },
      { $pull: { fcmTokens: fcmToken } },
      { new: true, runValidators: true }
    );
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

export const addNewAddress = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let { user, update } = req.body;
  if (update) update = JSON.parse(update);
  try {

    req.body.address = JSON.parse(req.body.address);
    let updatedCustomer;

    if (update) {
      updatedCustomer = await CustomerModel.findOneAndUpdate(
        { _id: user, "addresses.index": req.body.address['index'] },
        { "addresses.$": req.body.address },
        { new: true, runValidators: true }
      );
      if (updatedCustomer && updatedCustomer.currentAddress != undefined && updatedCustomer.currentAddress['index'] == req.body.address['index']) {
        updatedCustomer = await CustomerModel.findOneAndUpdate(
          { _id: user },
          { currentAddress: req.body.address },
          { new: true, runValidators: true }
        );
      }
    } else {
      updatedCustomer = await CustomerModel.findByIdAndUpdate(
        user,
        { $push: { addresses: req.body.address } },
        { new: true, runValidators: true }
      );
    }


    if (updatedCustomer) {
      return res.status(200).send({
        success: true,
        result: updatedCustomer,
        message: `Address ${update ? 'updated' : 'added'}  successfully`
      });
    } else {
      return res.status(400).send({
        success: false,
        message: `Failed to ${update ? 'update' : 'add'} address`
      });
    }

  } catch (error) {
    return res.status(400).send({
      success: false,
      error: error,
      message: `Failed to ${update ? 'update' : 'add'} address`
    });
  }
};
