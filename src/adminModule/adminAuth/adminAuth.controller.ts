import { sign, verify } from "jsonwebtoken";
import { Response, Request, NextFunction } from "express";
import { AdminAuthUserModel } from "./adminAuth";

export const registerAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await AdminAuthUserModel.create({
      ...req.body,
    });

    return res.status(200).send({
      success: true,
      result: user,
      accessToken: await createAccessToken(user),
    });
  } catch (error) {
    return res.status(400).send({
      success: false,
      error: error,
    });
  }
  //
};

const createAccessToken = async (userId: any): Promise<string> => {
  let token = sign(
    { userId: userId, type: "ADMIN" },
    process.env.ACCESS_TOKEN_SECRET!,
    {
      expiresIn: "180d",
    }
  );
  return token;
};

export const verifyAdminUser = async (req: Request, res: Response) => {
  let user;
  try {
    user = await AdminAuthUserModel.findOne({
      email: req.body.email,
      password: req.body.password,
    });
    if (!user) {
      return res.status(200).send({
        message: "Invalid User",
        type: false,
      });
    } else {
      const userId = user._id;
      return res.status(200).send({
        message: "Valid User",
        type: true,
        result: user,
        accessToken: await createAccessToken(userId),
      });
    }
  } catch (error) {
    throw new Error(error);
  }
};
export const getAdminDetails = async (req: Request, res: Response) => {
  let user;
  try {
    user = await AdminAuthUserModel.findOne({ _id: req.body.userId });
    if (!user) {
      return res.status(200).send({
        message: "Invalid User",
        type: false,
      });
    } else {
      return res.status(200).send({
        message: "Valid User",
        type: true,
        result: user,
      });
    }
  } catch (error) {
    throw new Error(error);
  }
};
