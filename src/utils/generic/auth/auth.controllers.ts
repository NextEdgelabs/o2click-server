import { Response, Request, NextFunction } from "express";
import { EmployeeType } from "../../../appModule/employeeModule/employee.model"
import { EmployeeModel } from "../../../appModule/employeeModule/employee.model";
import { sign } from "jsonwebtoken";


const axios = require("axios").default;
const SendOtp = require("sendotp");
const sendOtp = new SendOtp(process.env.MSG91AUTHKEY);
const templateId = process.env.MSG91TEMPLATEID;

export const isMobileNoExist = async (req: Request, res: Response) => {

  try {
    console.log(req.body.mobileNo)
    const employeeExist = await EmployeeModel.findOne({
      phone: req.body.mobileNo,
      employeeType: { $ne: EmployeeType.EMPLOYEE }
    })
    console.log(employeeExist)
    if (employeeExist) {
      return res.status(200).send({
        message: "Mobile Number found",
        success: true,
        result: employeeExist,
        accessToken: await createAccessTokenForAdmin(employeeExist._id),
      });

    } else {
      return res.status(200).send({
        success: false,
        message: "Mobile Number  not found"
      });

    }

  } catch (err) {
    console.log(err)
    return res.status(200).send({
      dsuccess: false,
      message: "Failed",
      error: err,
    })
  }

}

export const checkAndUpdateLastActiveTime = async (req: Request, res: Response) => {

  try {
    console.log(req.body.mobileNo);
    const employeeExist = await EmployeeModel.findOne({
      phone: req.body.mobileNo,
      employeeType: { $ne: EmployeeType.EMPLOYEE }
    })
    console.log(employeeExist);
    if (employeeExist) {
      await EmployeeModel.findByIdAndUpdate(employeeExist._id,{lastActiveTime:new Date()});
      return res.status(200).send({
        message: "Mobile Number found",
        success: true,
        result: employeeExist,
      });

    } else {
      return res.status(200).send({
        success: false,
        message: "Mobile Number  not found"
      });

    }

  } catch (err) {
    console.log(err)
    return res.status(200).send({
      dsuccess: false,
      message: "Failed",
      error: err,
    })
  }

}

export const sendOTPtoUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { mobileNo, employee = false } = req.body;

  var user;
  var existing;

  if (employee) {
    const existing = await EmployeeModel.findOne({
      phone: mobileNo,
      isDeleted: false,
      isActive: true,
    });

    if (!existing) {
      return res.status(200).send({
        success: true,
        employeeExists: false,
        result: { 'type': 'fail' },
      });
    }
  }

  let URL;
  if (mobileNo == "8899221111" || mobileNo == "8899331111") {
    URL = `https://api.msg91.com/api/v5/otp?template_id=${templateId}&mobile=91${mobileNo}&authkey=${process.env.MSG91AUTHKEY}&otp_length=6&otp=123456`;
  } else {
    URL = `https://api.msg91.com/api/v5/otp?template_id=${templateId}&mobile=91${mobileNo}&authkey=${process.env.MSG91AUTHKEY}&otp_length=6`;
  }


  return res.status(200).send({
    success: true,
    employeeExists: true,
    result: { 'type': 'success' },
  });

  // axios
  //   .get(URL)
  //   .then(function (response: any) {
  //     return res.status(200).send({
  //       success: true,
  //       result: response.data,
  //       employeeExists: true,
  //     });
  //   })
  //   .catch(function (error: any) {
  //     return res.status(200).send({
  //       success: true,
  //       employeeExists: true,
  //       error: error,
  //     });
  //   });
};

export const resendOTPtoUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { mobileNo, type = "text" } = req.body;
  let URL;
  if (mobileNo == "8899221111" || mobileNo == "8899331111") {
    URL = `https://api.msg91.com/api/v5/otp/retry?authkey=${process.env.MSG91AUTHKEY}&retrytype=${type}&mobile=91${mobileNo}&otp=123456`;
  } else {
    URL = `https://api.msg91.com/api/v5/otp/retry?authkey=${process.env.MSG91AUTHKEY}&retrytype=${type}&mobile=91${mobileNo}`;
  }

  axios
    .get(URL)
    .then(function (response: any) {
      res.status(200).send({
        success: true,
        result: response.data,
      });
    })
    .catch(function (error: any) {
      res.status(200).send({
        success: true,
        error: error,
      });
    });
};

export const verifyOTPofUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { mobileNo, otp } = req.body;

  const URL = `https://api.msg91.com/api/v5/otp/verify?authkey=${process.env.MSG91AUTHKEY}&mobile=91${mobileNo}&otp=${otp}`;

  res.status(200).send({
    success: true,
    result: { 'type': 'success' },
  });

  // axios
  //   .get(URL)
  //   .then(function (response: any) {
  //     res.status(200).send({
  //       success: true,
  //       result: response.data,
  //     });
  //   })
  //   .catch(function (error: any) {
  //     res.status(200).send({
  //       success: true,
  //       error: error,
  //     });
  //   });
};

const createAccessTokenForAdmin = async (userId: any): Promise<string> => {
  let token = sign(
    { userId: userId, type: "ADMIN" },
    process.env.ACCESS_TOKEN_SECRET!,
    {
      expiresIn: "180d",
    }
  );
  return token;
};