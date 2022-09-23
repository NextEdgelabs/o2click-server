import { NotificationModel } from "../../appModule/notificationModule/notification";
import { Response, Request } from "express";

export const fetchNotification = async (
  req: Request,
  res: Response
) => {
  try {
    const { employee, user } = req.body;

    let conditions: any = {};

    if (employee) {
        conditions["employee"] = { $exists: 1 };
    }
    // if (user) {
    //     conditions["customer"] = { $exists: 1 };
    // }
    console.log(conditions)
    const notification = await NotificationModel.find(conditions);
    if (notification) {
      return res.status(200).send({
        message: "notification fetched successfully",
        success: true,
        result: notification,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch notification",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch notification requests",
      error: err,
    });
  }
};
