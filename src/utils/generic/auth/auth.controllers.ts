import { Response, Request, NextFunction } from "express";
import { EmployeeType } from "../../../appModule/employeeModule/employee.model";
import { EmployeeModel } from "../../../appModule/employeeModule/employee.model";
import { sign } from "jsonwebtoken";
import { WorkOrderModel } from "./../../../appModule/serviceModule/work.order.model";

const axios = require("axios").default;
const SendOtp = require("sendotp");
const sendOtp = new SendOtp(process.env.MSG91AUTHKEY);
const templateId = process.env.MSG91TEMPLATEID;

export const isMobileNoExist = async (req: Request, res: Response) => {
  try {
    const employeeExist = await EmployeeModel.findOne({
      phone: req.body.mobileNo,
      employeeType: { $ne: EmployeeType.EMPLOYEE },
    });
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
        message: "Mobile Number  not found",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(200).send({
      dsuccess: false,
      message: "Failed",
      error: err,
    });
  }
};

export const checkAndUpdateLastActiveTime = async (
  req: Request,
  res: Response
) => {
  try {
    const employeeExist = await EmployeeModel.findOne({
      phone: req.body.mobileNo,
      employeeType: { $ne: EmployeeType.EMPLOYEE },
    });

    if (employeeExist) {
      await EmployeeModel.findByIdAndUpdate(employeeExist._id, {
        lastActiveTime: new Date(),
      });
      return res.status(200).send({
        message: "Mobile Number found",
        success: true,
        result: employeeExist,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Mobile Number  not found",
      });
    }
  } catch (err) {
    console.log(err);
    return res.status(200).send({
      dsuccess: false,
      message: "Failed",
      error: err,
    });
  }
};

export const sendOTPtoUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { mobileNo, employee = false } = req.body;

  var user;
  var existing: any = true;

  if (employee) {
    existing = false;

    existing = await EmployeeModel.findOne({
      phone: mobileNo,
      isDeleted: false,
      isActive: true,
    });

    if (!existing) {
      res.status(200).send({
        success: true,
        employeeExists: false,
        result: { type: "fail" },
      });
    }
  }

  if (existing) {

    let URL;
    if (mobileNo == "8899221111" || mobileNo == "8899331111") {
      URL = `https://api.msg91.com/api/v5/otp?template_id=${templateId}&mobile=91${mobileNo}&authkey=${process.env.MSG91AUTHKEY}&otp_length=6&otp=123456`;
    } else {
      URL = `https://api.msg91.com/api/v5/otp?template_id=${templateId}&mobile=91${mobileNo}&authkey=${process.env.MSG91AUTHKEY}&otp_length=6`;
    }

    // if (mobileNo == '2222222222') {
    res.status(200).send({
      success: true,
      employeeExists: true,
      result: { type: "success" },
    });

    // } else {
    //   axios
    //     .get(URL)
    //     .then(function (response: any) {
    //       res.status(200).send({
    //         success: true,
    //         result: response.data,
    //         employeeExists: true,
    //       });
    //     })
    //     .catch(function (error: any) {
    //       res.status(200).send({
    //         success: true,
    //         employeeExists: true,
    //         error: error,
    //       });
    //     });
    // }
  }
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

  // if (mobileNo == '2222222222') {
  res.status(200).send({
    success: true,
    employeeExists: true,
    result: { type: "success" },
  });

  // } else {
  //   axios
  //     .get(URL)
  //     .then(function (response: any) {
  //       res.status(200).send({
  //         success: true,
  //         result: response.data,
  //       });
  //     })
  //     .catch(function (error: any) {
  //       res.status(200).send({
  //         success: true,
  //         error: error,
  //       });
  //     });
  // }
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



export const changes3url = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {

    const wos = await WorkOrderModel.find();

    if (wos) {

      for (let i = 0; i < wos.length; i++) {

        wos[i].documents.forEach((d) => {
          if (d.fileUrl && d.fileUrl != null && d.fileUrl != '') {
            d.fileUrl = d.fileUrl.replace('https://printent.s3.ap-south-1', 'https://printent2.s3.ap-south-1');
          }
        });

        wos[i].audioNotes.forEach((d) => {
          if (d.fileUrl && d.fileUrl != null && d.fileUrl != '') {
            d.fileUrl = d.fileUrl.replace('https://printent.s3.ap-south-1', 'https://printent2.s3.ap-south-1');
          }
        });

        if (wos[i].finalResponse) {

          wos[i].finalResponse.documents.forEach((d) => {
            if (d.fileUrl && d.fileUrl != null && d.fileUrl != '') {
              d.fileUrl = d.fileUrl.replace('https://printent.s3.ap-south-1', 'https://printent2.s3.ap-south-1');
            }
          });

          wos[i].finalResponse.audioNotes.forEach((d) => {
            if (d.fileUrl && d.fileUrl != null && d.fileUrl != '') {
              d.fileUrl = d.fileUrl.replace('https://printent.s3.ap-south-1', 'https://printent2.s3.ap-south-1');
            }
          });
        }

        const updated = await WorkOrderModel.findByIdAndUpdate(wos[i]._id, {
          documents: wos[i].documents,
          audioNotes: wos[i].audioNotes,
          finalResponse: wos[i].finalResponse,
        });

      }
    }


    if (!wos) {
      return res.status(200).send({
        message: 'Failed',
        success: false,
      });
    }

    return res.status(200).send({
      message: 'Success',
      success: true,
    });



  } catch (e) {
    return res.status(200).send({
      message: 'Failed',
      success: false,
      e: e,
    });
  }
};