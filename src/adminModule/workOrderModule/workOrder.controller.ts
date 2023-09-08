import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";

import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import { NotificationType } from "./../../appModule/notificationModule/notification";
import {
  createNotification,
  sendPushNotification,
} from "./../../appModule/notificationModule/notification.controller";
import { EmployeeModel } from "./../../appModule/employeeModule/employee.model";
import { checkAndGiveCashback } from "./../../appModule/transactionModule/transaction.controller";
import { CustomerModel } from "./../../appModule/customerModule/customer.model";
import { ServiceModel } from "./../../appModule/serviceModule/service.model";
import {
  TransactionModel,
  TransactionType,
  TransactionStatus as TTS,
  TransactionMedium,
  TransactionFor,
} from "./../../appModule/transactionModule/transaction.model";

export const fetchworkOrderWithId = async (req: Request, res: Response) => {
  try {
    const { workOrderId } = req.params;
    const workOrder = await WorkOrderModel.findOne({ _id: workOrderId })
      .populate("service")
      .populate("customer")
      .populate("employee");

    if (workOrder) {
      return res.status(200).send({
        message: "workorder fetched with id successfully",
        success: true,
        result: workOrder,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch workorder",
      });
    }
  } catch (err) {
    return res.status(200).send({
      dsuccess: false,
      message: "Failed to fetch workorder requests",
      error: err,
    });
  }
};

export const fetchExpressServiceCount = async (req: Request, res: Response) => {
  try {
    const expressServiceCount = await WorkOrderModel.findOne({
      isUrgent: true,
    }).countDocuments();

    if (expressServiceCount) {
      return res.status(200).send({
        message: "expressServiceCount fetched successfully",
        success: true,
        result: expressServiceCount,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch expressServiceCount",
      });
    }
  } catch (err) {
    return res.status(200).send({
      dsuccess: false,
      message: "Failed to fetch workorder requests",
      error: err,
    });
  }
};

export const fetchWorkOrders = async (req: Request, res: Response) => {
  try {
    let { status, user, accessUserRole } = req.body;
    let workOrder;

    if (status == "Overdue") {
      let currentDate = new Date(new Date().setHours(0, 0, 0));
      if (accessUserRole == "Admin") {
        workOrder = await WorkOrderModel.find({
          employeeDueDate: { $lt: currentDate },
          customerServiceStatus: { $ne: ServiceStatus.COMPLETED },
        })
          .populate("customer")
          .sort({ isUrgent: 1 });
      } else {
        workOrder = await WorkOrderModel.find({
          employeeDueDate: { $lt: currentDate },
          manager: user,
          customerServiceStatus: { $ne: ServiceStatus.COMPLETED },
        })
          .populate("customer")
          .sort({ isUrgent: 1 });
      }
    } else {
      let condition: any = { employeeServiceStatus: status };
      if (status == ServiceStatus.PENDING) {
        condition.transactionStatus = TransactionStatus.SUCCESS;
      }
      if (accessUserRole != "Admin") {
        condition.manager = user;
      }
      // else {
      //     // workOrder = await WorkOrderModel.find(condition).populate('customer');
      // }
      workOrder = await WorkOrderModel.find(condition)
        .populate("customer")
        .sort({ isUrgent: 1 });
    }

    if (workOrder) {
      return res.status(200).send({
        message: " workorders fetched successfully",
        success: true,
        result: workOrder,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch  workorders",
      });
    }
  } catch (err) {
    return res.status(200).send({
      dsuccess: false,
      message: "Failed to fetch workorder requests",
      error: err,
    });
  }
};

export const setFinalServiceStatus = async (req: Request, res: Response) => {
  try {
    const { status, service_Id } = req.body;
    const workOrder: any = await WorkOrderModel.findByIdAndUpdate(
      service_Id,
      { employeeServiceStatus: status, customerServiceStatus: status },
      { new: true }
    ).populate("customer");

    if (workOrder) {
      if (status == ServiceStatus.STUCK || status == ServiceStatus.INPROGRESS) {
        const employee = await EmployeeModel.findById(workOrder.employee);
        const customer = workOrder.customer;

        if (employee) {
          const fcmTokens = employee.fcmTokens;
          const titleAndBody = {
            title: "Work order updated",
            body: `Status changed to ${status}`,
          };

          let notificationDetails = {
            notification: titleAndBody,
            fcmTokens: fcmTokens,
            data: {
              featureId: workOrder._id,
              type: NotificationType.ORDER,
            },
            featureId: workOrder._id,
            notificationData: {
              // "employeeName": employee.fullName,
            },
            ...titleAndBody,
            remarks: "",
            employee: employee._id,
            thumbnail: "",
            avatar: "",
            senderName: "O2 Click",
            notificationtype: NotificationType.ORDER,
          };

          sendPushNotification(notificationDetails);
          createNotification(notificationDetails);
        }

        if (customer && status == ServiceStatus.INPROGRESS) {
          const fcmTokens = customer.fcmTokens;
          const titleAndBody = {
            title: "Service status update",
            body: "Your request is now in progress!",
          };

          let notificationDetails = {
            notification: titleAndBody,
            fcmTokens: fcmTokens,
            data: {
              featureId: workOrder._id,
              type: NotificationType.ORDER,
            },
            featureId: workOrder._id,
            notificationData: {
              // "employeeName": employee.fullName,
            },
            ...titleAndBody,
            remarks: "",
            customer: customer._id,
            thumbnail: "",
            avatar: "",
            senderName: "O2 Click",
            notificationtype: NotificationType.ORDER,
          };

          sendPushNotification(notificationDetails);
          createNotification(notificationDetails);
        }
      }

      return res.status(200).send({
        message: "Status updated successfully",
        success: true,
        result: workOrder,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update status",
      });
    }
  } catch (err) {
    return res.status(200).send({
      dsuccess: false,
      message: "Failed to fetch service requests",
      error: err,
    });
  }
};

export const setCompletedResponse = async (req: any, res: Response) => {
  try {
    const { text, workOrderId } = req.body;
    req.body.documents = [];
    req.body.audioNotes = [];

    if (req.files != null) {
      if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
        for (const key in req.files) {
          let S3Response: any;
          let fileName = `${req.files[key].name}`;
          let fileData = req.files[key].data;

          await uploadToS3Bucket(fileName, fileData).then(async (data) => {
            S3Response = data;
          });

          let extension = fileName.split(".")[fileName.split(".").length - 1];

          if (extension == "mp3") {
            req.body.audioNotes.push({
              name: req.files[key].name,
              fileUrl: S3Response!.Location,
            });
          } else {
            req.body.documents.push({
              name: req.files[key].name,
              fileUrl: S3Response!.Location,
            });
          }
        }
      }
    }
    let finalResponse = {
      text: text,
      documents: req.body.documents,
      audioNotes: req.body.audioNotes,
    };

    const order = await WorkOrderModel.findByIdAndUpdate(
      workOrderId,
      {
        finalResponse: finalResponse,
        customerServiceStatus: ServiceStatus.COMPLETED,
        employeeServiceStatus: ServiceStatus.COMPLETED,
        completedOn: new Date(),
      },
      { new: true }
    ).populate("customer");

    if (order) {
      const customer: any = order.customer;

      let updateEmployeeWalletQuery: any = {};

      if (!order.employeeCutSettled) {
        updateEmployeeWalletQuery = {
          $inc: {
            walletBalance: order.employeeCut,
            totalEarnedMoney: order.employeeCut,
          },
        };
      }

      const employee = await EmployeeModel.findByIdAndUpdate(
        order.employee,
        updateEmployeeWalletQuery,
        { new: true }
      );

      if (employee && !order.employeeCutSettled) {
        await WorkOrderModel.findByIdAndUpdate(workOrderId, {
          employeeCutSettled: true,
        });

        const empCutTransaction = await TransactionModel.create({
          employee: employee._id,
          totalAmount: order.employeeCut,
          walletAmount: order.employeeCut,
          transactionType: TransactionType.CREDIT,
          transactionStatus: TTS.SUCCESS,
          transactionMedium: TransactionMedium.WALLET,
          transactionFor: TransactionFor.WORKORDER,
          paidSuccesOn: new Date(),
          service: order.service,
          workOrder: order._id,
        });
      }

      if (order.manager != null && order.manager != undefined) {
        await EmployeeModel.findByIdAndUpdate(order.manager, {
          $inc: { assignedCount: -1, completedCount: 1 },
        });
      }
      const service = await ServiceModel.findById(order.service);

      if (employee && service && !order.employeeCutSettled) {
        const titleAndBody = {
          title: `${service.name} completed successfully`,
          body: `You received Rs ${order.employeeCut} in your O2 Click wallet`,
        };

        let notificationDetails = {
          notification: titleAndBody,
          fcmTokens: employee.fcmTokens,
          data: {
            featureId: order._id,
            type: NotificationType.TRANSACTION,
          },
          featureId: order._id,
          notificationData: {
            // "customerName": customer.fullName,
          },
          ...titleAndBody,
          remarks: "",
          employee: employee._id,
          thumbnail: "",
          avatar: "",
          senderName: "O2 Click",
          notificationtype: NotificationType.TRANSACTION,
        };

        sendPushNotification(notificationDetails);
        createNotification(notificationDetails);
      }

      const titleAndBody = {
        title: "Your service is complete",
        body: "Tap to view details",
      };

      let notificationDetails = {
        notification: titleAndBody,
        fcmTokens: customer.fcmTokens,
        data: {
          featureId: order._id,
          type: NotificationType.ORDER,
        },
        featureId: order._id,
        notificationData: {
          // "customerName": customer.fullName,
        },
        ...titleAndBody,
        remarks: "",
        customer: customer._id,
        thumbnail: "",
        avatar: "",
        senderName: "O2 Click",
        notificationtype: NotificationType.ORDER,
      };

      sendPushNotification(notificationDetails);
      createNotification(notificationDetails);

      // const cashbackResponse = await checkAndGiveCashback(order);

      return res.status(200).send({
        message: "Final response submitted successfully",
        success: true,
        result: order,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to submit final response",
      });
    }
  } catch (err) {
    return res.status(200).send({
      dsuccess: false,
      message: "Failed to fetch service requests",
      error: err,
    });
  }
};

export const updateEmployeeDueDate = async (req: Request, res: Response) => {
  try {
    const { id, dueDate } = req.body;

    const updatedDueDate = await WorkOrderModel.findByIdAndUpdate(
      id,
      { employeeDueDate: dueDate },
      { new: true }
    );
    if (updatedDueDate) {
      return res.status(200).send({
        message: "Due Date Updated successfully",
        success: true,
        result: updatedDueDate,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update due date",
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to update due date",
      error: err,
    });
  }
};

export const fetchSiteStats = async (req: Request, res: Response) => {
  try {
    var start = new Date();
    start.setHours(0, 0, 0, 0);

    var end = new Date();
    end.setHours(23, 59, 59, 999);

    let assigned = await WorkOrderModel.find({
      employeeServiceStatus: ServiceStatus.ASSIGNED,
      updatedAt: { $gte: start, $lt: end },
    })
      .populate("customer")
      .countDocuments();
    let completed = await WorkOrderModel.find({
      completedOn: { $gte: start, $lt: end },
    })
      .populate("customer")
      .countDocuments();

    let inprogress = await WorkOrderModel.find({
      employeeServiceStatus: ServiceStatus.INPROGRESS,
      updatedAt: { $gte: start, $lt: end },
    }).countDocuments();
    let overdue = await WorkOrderModel.find({
      customerDueDate: { $gt: new Date() },
    }).countDocuments();

    return res.status(200).send({
      message: " Site Stats fetched successfully",
      success: true,
      result: {
        assigned: assigned,
        completed: completed,
        inprogress: inprogress,
        overdue: overdue,
      },
    });
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to fetch site stats",
      error: err,
    });
  }
};

export const fetchPastServices = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;

    const pastService = await WorkOrderModel.find({ customer: id })
      .populate("service")
      .populate("employee")
      .populate("customer");
    if (pastService) {
      return res.status(200).send({
        message: "Past Service fetched successfully",
        success: true,
        result: pastService,
      });
    } else {
      return res.status(200).send({
        success: false,
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      error: err,
    });
  }
};

export async function updateWorkOrderStatus() {
  return new Promise(async (res, rej) => {
    try {
      let currentDate = new Date(new Date().setHours(0, 0, 0));
      let orders = await WorkOrderModel.find({
        employeeServiceStatus: ServiceStatus.ASSIGNED,
      });
      if (orders != null && orders != undefined) {
        // res(reportDetail);
        for (let i = 0; i < orders.length; i++) {
          let order = orders[i];
          if (order.employeeDueDate < currentDate) {
            await WorkOrderModel.findByIdAndUpdate(order._id, {
              isOverDue: true,
            });
          }
          console.log(order.isOverDue);
        }
      }
    } catch (error) {
      res(null);
    }
  });
}
