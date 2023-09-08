import { NotificationModel } from "../../appModule/notificationModule/notification";
import { Response, Request } from "express";
import { WithdrawRequestModel } from "../../appModule/transactionModule/withdrawRequest.model";
import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";
import { TransactionModel } from "../../appModule/transactionModule/transaction.model";
import { MessageModel } from "../../appModule/chatModule/message.model";
import { ChatRoomModel } from "../../appModule/chatModule/chatroom.model";

export const fetchNotification = async (req: Request, res: Response) => {
  try {
    const { user, accessUserRole } = req.body;

    let conditions: any = { $or: [] };
    if (accessUserRole == "Manager") {
      conditions.$or.push({ manager: user });
    } else if (accessUserRole == "Admin") {
      conditions.$or.push({ manager: { $exists: false } });
    }

    const notification = await NotificationModel.find(conditions).sort({createdAt : -1});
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

export const fetchNewNotification = async (req: Request, res: Response) => {
  try {
    const { user, accessUserRole } = req.body;

    let conditions: any = { $or: [], isViewed: false };
    if (accessUserRole == "Manager") {
      conditions.$or.push({ manager: user });
    } else if (accessUserRole == "Admin") {
      conditions.$or.push({ manager: { $exists: false } });
    }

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

export const redirectToNotification = async (req: Request, res: Response) => {
  try {
    const { id, notificationId } = req.body;

    const order = await WorkOrderModel.find({ _id: id });
    const transaction = await WithdrawRequestModel.find({ _id: id });
    const message = await ChatRoomModel.find({ _id: id }).populate({path: 'workOrder', model: WorkOrderModel });

    await NotificationModel.findByIdAndUpdate(notificationId, {
      isViewed: true,
    });

    if (order || transaction || message) {
      return res.status(200).send({
        message: "redirected successfully",
        success: true,
        result: {
          order,
          transaction,
          message,
        },
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to redirected",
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
