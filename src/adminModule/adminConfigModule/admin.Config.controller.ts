import { Response, Request, NextFunction } from "express";
import { ErrorResponse } from "../../utils/errorResponse";

import { AppConfigModel } from "../../appModule/appGeneralInfo/model/appConfig.model";

import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";

export const fetchConfigInfo = async (req: Request, res: Response) => {
  try {
    const config = await AppConfigModel.find({
      $or: [{ type: "Razorpay" }, { type: "Tax" }],
    });

    if (config) {
      return res.status(200).json({
        result: config,
        success: true,
      });
    } else {
      return res.status(200).json({
        success: false,
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};
export const updateConfigInfo = async (req: Request, res: Response) => {
  try {
    const {
      razorpay_id,
      tax_id,
      tax,
      id,
      isPercent,
      employeeCut,
      employeeCut_id,
    } = req.body;
    let value = {
      cut: employeeCut,
      isPercent: isPercent,
    };

    const updatedRezorpay = await AppConfigModel.findByIdAndUpdate(
      razorpay_id,
      { value: id },
      { new: true }
    );
    const updatedTax = await AppConfigModel.findByIdAndUpdate(
      tax_id,
      { value: tax },
      { new: true }
    );
    const updatedEmployeeCut = await AppConfigModel.findByIdAndUpdate(
      employeeCut_id,
      { value: value },
      { new: true }
    );
    if (updatedRezorpay && updatedTax) {
      return res.status(200).send({
        message: "Config Updated successfully",
        success: true,
        result: {
          updatedRezorpay,
          updatedTax,
          updatedEmployeeCut,
        },
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update Config",
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};

export const fetchCashbackInfo = async (req: Request, res: Response) => {
  try {
    const config = await AppConfigModel.find({ commonType: "Cashback" });

    if (config) {
      return res.status(200).json({
        result: config,
        success: true,
      });
    } else {
      return res.status(200).json({
        success: false,
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};

export const fetchEmployeeCutInfo = async (req: Request, res: Response) => {
  try {
    const config = await AppConfigModel.find({ commonType: "EmployeeCut" });

    if (config) {
      return res.status(200).json({
        result: config,
        success: true,
      });
    } else {
      return res.status(200).json({
        success: false,
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};

export const updateCashbackInfo = async (req: Request, res: Response) => {
  try {
    const { id, isPercent, cashBack, orderCount, withinMonths } = req.body;

    let value = {
      orderCount: parseInt(orderCount),
      withinMonths: withinMonths,
      amountPerOrder: {
        isPercent: isPercent,
        value: parseInt(cashBack),
      },
    };
    const updateCashbackInfo = await AppConfigModel.findByIdAndUpdate(
      id,
      { value: value },
      { new: true }
    );
    if (updateCashbackInfo) {
      return res.status(200).send({
        message: "Config Updated successfully",
        success: true,
        result: updateCashbackInfo,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update config",
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};

export const fetchPrivacyPolicy = async (req: Request, res: Response) => {
  try {
    const config = await AppConfigModel.find({
      $or: [{ type: "PrivacyPolicy" }],
    });

    if (config) {
      return res.status(200).json({
        result: config,
        message: "Privacy Policy fetched successfully",
        success: true,
      });
    } else {
      return res.status(200).json({
        success: false,
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      message: "Failed to fetch Privacy Policy",
      error: e,
    });
  }
};

export const createInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let config = await AppConfigModel.create(req.body);
  return res.status(200).send({
    message: "Success",
    success: true,
    result: config,
  });
};

export const updateInfo = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { body } = req;
  const { infoId } = body;
  let config;
  config = await AppConfigModel.findById(infoId);
  if (!config) {
    return next(new ErrorResponse(`Info not found by this id:${infoId}`, 404));
  }
  config = await AppConfigModel.findByIdAndUpdate(
    { _id: infoId },
    { value: req.body.content },
    {
      new: true,
      runValidators: true,
    }
  );
  res.status(200).send({
    message: "Success",
    success: true,
    result: config,
  });
};
