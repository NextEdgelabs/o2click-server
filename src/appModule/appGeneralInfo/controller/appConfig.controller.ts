import { AppConfigModel } from "../model/appConfig.model";
import { Response, Request, NextFunction } from "express";
import { geocoder } from "./../../../utils/geocoder";

export const insertAppConfig = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  if (req.body.type == "FAQ") {
    req.body.value = JSON.stringify(req.body.value);
  }
  let data = await AppConfigModel.create(req.body);
  if (data) {
    res.status(200).json({
      message: "Details added successfully",
      detail: data,
      type: true,
    });
  } else {
    res.status(500).json({
      message: "Error adding Details",
      type: false,
    });
  }
};
export const fetchAppConfig = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  try {
    const config = await AppConfigModel.findOne({
      type: req.body.type,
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

export const fetchCommonAppConfig = async (
  req: any,
  res: Response,
  next: NextFunction
) => {
  const config = await AppConfigModel.find({
    commonType: req.body.commonType,
  });

  res.status(200).json({
    result: config,
    success: true,
  });
};



export async function getDetailsFromPincode(pincode: any) {
  try {
    const data = await geocoder.geocode(pincode);
    return {
      city: data[0]['city'] == null ? '' : data[0]['city'],
      state: data[0]['administrativeLevels']['level1long'],
    };
  } catch (error) {
    return {
      'city': '',
      'state': '',
    };
  }
}


export const getStateCity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { pincode } = req.body;

    const data = await getDetailsFromPincode(pincode);

    return res.status(201).json({
      success: true,
      result: data,
    });
  } catch (error) {
    return res.status(400).send({
      success: false,
    });
  }
};