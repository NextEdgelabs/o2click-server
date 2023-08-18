import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { ServiceModel } from "../../appModule/serviceModule/service.model";
import { initializeTransaction } from "./../../appModule/transactionModule/transaction.controller";
import { ServiceStatus, TransactionMedium, TransactionStatus, WorkOrderModel } from "./../../appModule/serviceModule/work.order.model";
import { TransactionFor, TransactionType, TransactionStatus as TTS, } from "./../../appModule/transactionModule/transaction.model";
import { CustomerModel } from "./../../appModule/customerModule/customer.model";
import { autoRefund } from "./../../appModule/serviceModule/work.order.controller";
import { EmployeeModel, EmployeeType } from "./../..//appModule/employeeModule/employee.model";
import { NotificationType } from "./../..//appModule/notificationModule/notification";
import { sendPushNotification, createNotification } from "./../..//appModule/notificationModule/notification.controller";

export const fetchAllServices = async (req: Request, res: Response) => {
  try {
    const { searchString } = req.body;
    if (searchString == "") {
      var services = await ServiceModel.find().sort({ createdAt: 1 });
    } else {
      var services = await ServiceModel.find({
        name: { $regex: searchString, $options: "i" },
      });
    }

    if (services) {
      return res.status(200).send({
        message: "Services fetched successfully",
        success: true,
        result: services,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch services",
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to fetch services",
      error: error,
    });
  }
};

export const fetchServiceWithId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const service = await ServiceModel.findById(id);
    if (service) {
      return res.status(200).send({
        message: "",
        success: true,
        result: service,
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

export const AddServices = async (req: any, res: Response) => {
  try {
    const { express, normal, description, name } = req.body;
    req.body.documents = [];
    let imageUrl: String;
    req.body.audioNotes = [];

    const price = { normal: parseInt(normal), express: parseInt(express) };
    const service = await ServiceModel.findOne({ name: name });
    if (service) {
      return res.status(200).send({
        message: "Service already exist",
        success: false,
        result: service,
      });
    } else {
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
        imageUrl = req.body.documents[0].fileUrl;
      } else {
        imageUrl = "";
      }

      const newService = await ServiceModel.create({
        ...req.body,
        price: price,
        imageUrl: imageUrl,
      });
      if (newService) {
        return res.status(200).send({
          message: "Service created successfully",
          success: true,
          result: newService,
        });
      } else {
        return res.status(200).send({
          success: false,
          message: "Failed to create the service",
        });
      }
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to create the service",
      error: error,
    });
  }
};

export const updateServices = async (req: any, res: Response) => {
  try {
    const { name, description, express, normal, id } = req.body;
    req.body.documents = [];
    let imageUrl: String;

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

          req.body.documents.push({
            name: req.files[key].name,
            fileUrl: S3Response!.Location,
          });
        }
      }
      imageUrl = req.body.documents[0].fileUrl;
    } else {
      if (req.body.fileContent != null) {
        imageUrl = req.body.fileContent;
      } else {
        imageUrl = "";
      }
    }

    const price = {
      normal: parseInt(normal),
      express: parseInt(express),
    };
    const updatedService = await ServiceModel.findByIdAndUpdate(
      id,
      { ...req.body, price: price, imageUrl: imageUrl },
      { new: true }
    );
    if (updatedService) {
      return res.status(200).send({
        message: "Service Updated successfully",
        success: true,
        result: updatedService,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update service",
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to update the service",
      error: error,
    });
  }
};

export const setServiceStatus = async (req: Request, res: Response) => {
  try {
    const { id, status, isDeletedCompletely } = req.body;

    const updatedService = await ServiceModel.findByIdAndUpdate(
      id,
      { isDeleted: status, isDeletedCompletely: isDeletedCompletely },
      { new: true }
    );
    if (updatedService) {
      return res.status(200).send({
        message: "Service Updated successfully",
        success: true,
        result: updatedService,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update service",
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to update service",
      error: err,
    });
  }
};

export const rejectWorkOrder = async (req: Request, res: Response) => {
  try {
    const { workOrderId, withdrawal, accessUserRole } = req.body;

    let updatedServiceRequest;

    const existingServiceRequest = await WorkOrderModel.findById(workOrderId);

    if (!existingServiceRequest) {
      return res.status(200).send({
        success: false,
        message: "Failed to reject & refund order",
      });
    }

    // if (existingServiceRequest.cashAmount <= 0 && existingServiceRequest.walletAmount > 0) {
    // await initializeTransaction({
    //   customer: existingServiceRequest.customer,
    //   workOrder: existingServiceRequest._id,
    //   service: existingServiceRequest.service,
    //   transactionStatus: TTS.SUCCESS,
    //   transactionType: TransactionType.CREDIT,
    //   transactionMedium: TransactionMedium.WALLET,
    //   transactionFor: TransactionFor.REFUND,
    //   cashAmount: refundData["refundCash"],
    //   walletAmount: refundData["refundWallet"],
    //   totalAmount:
    //     refundData["refundCash"] + refundData["refundWallet"],
    //   paidSuccesOn: new Date(),
    // });
    // }

    let toUpdateData: any = {
      customerServiceStatus: ServiceStatus.REJECTED,
      employeeServiceStatus: ServiceStatus.REJECTED,
      cancelledOn: new Date(),
    };

    const refundData: any = {};
    refundData["refundPercent"] = parseInt(withdrawal);

    refundData["refundCash"] =
      (refundData["refundPercent"] / 100) *
      (existingServiceRequest.cashAmount
        // +(existingServiceRequest.conversionCashAmount ?? 0)
      );

    refundData["refundWallet"] =
      (refundData["refundPercent"] / 100) *
      (existingServiceRequest.walletAmount
        // +(existingServiceRequest.conversionWalletAmount ?? 0)
      );

    toUpdateData.refundData = refundData;

    if (refundData["refundCash"] == 0 && refundData["refundWallet"] > 0) {
      const updatedWalletUser = await CustomerModel.findByIdAndUpdate(
        existingServiceRequest.customer,
        {
          $inc: { walletBalance: refundData["refundWallet"] },
        }
      );

      if (updatedWalletUser) {
        await initializeTransaction({
          customer: existingServiceRequest.customer,
          workOrder: existingServiceRequest._id,
          service: existingServiceRequest.service,
          transactionStatus: TTS.SUCCESS,
          transactionType: TransactionType.CREDIT,
          transactionMedium: TransactionMedium.WALLET,
          transactionFor: TransactionFor.REFUND,
          cashAmount: refundData["refundCash"],
          walletAmount: refundData["refundWallet"],
          totalAmount:
            refundData["refundCash"] + refundData["refundWallet"],
          paidSuccesOn: new Date(),
        });

        toUpdateData.refundedOn = new Date();
        toUpdateData.transactionStatus = TransactionStatus.REFUNDCOMPLETED;
      }

    } else if (refundData["refundCash"] > 0) {
      const transaction: any = existingServiceRequest.transactionId;
      const response = await autoRefund(
        refundData["refundCash"],
        transaction["rzpPaymentId"]
      );

      if (!response) {
        return res.status(200).send({
          success: false,
          message:
            "Failed to reject service request. Please try again later.",
        });
      }

      toUpdateData.transactionStatus = TransactionStatus.REFUNDINITIATED;
    }

    updatedServiceRequest = await WorkOrderModel.findByIdAndUpdate(
      workOrderId,
      toUpdateData,
      { new: true }
    ).populate("service");

    if (updatedServiceRequest) {
      if (updatedServiceRequest.employee) {
        let receivers: any = {};
        let fcmTokens: any = [];
        const service: any = updatedServiceRequest.service;
        const customer = await CustomerModel.findById(
          updatedServiceRequest.customer,
          { fullName: 1 }
        );
        const employee = await EmployeeModel.findById(
          updatedServiceRequest.employee,
          { fcmTokens: 1 }
        );

        if (updatedServiceRequest.employee || updatedServiceRequest.manager) {
          if (updatedServiceRequest.manager && accessUserRole == EmployeeType.ADMIN) {
            receivers.manager = updatedServiceRequest.manager;
          }
          if (updatedServiceRequest.employee) {
            receivers.employee = updatedServiceRequest.employee;
          }

          if (employee) fcmTokens = employee.fcmTokens;

          const titleAndBody = {
            title: `${service.name} service rejected`,
            body: `O2 Click has rejected the service order`,
          };

          let notificationDetails = {
            notification: titleAndBody,
            fcmTokens: fcmTokens,
            data: {
              featureId: updatedServiceRequest._id,
              type: NotificationType.ORDER,
            },
            featureId: updatedServiceRequest._id,
            notificationData: {
              // "customerName": customer.fullName,
            },
            ...titleAndBody,
            remarks: "",
            ...receivers,
            thumbnail: "",
            avatar: "",
            senderName: "O2 Click",
            notificationtype: NotificationType.ORDER,
          };

          if (fcmTokens.length > 0) sendPushNotification(notificationDetails);
          createNotification(notificationDetails);
        }
      }

      if (updatedServiceRequest.customer) {

        const customer = await CustomerModel.findById(
          updatedServiceRequest.customer,
          { fullName: 1 }
        );

        if (customer) {
          const fcmTokens = customer.fcmTokens;

          const titleAndBody = {
            title: `O2 Click has rejected your service request`,
            body: `Tap to view`,
          };

          let notificationDetails = {
            notification: titleAndBody,
            fcmTokens: fcmTokens,
            data: {
              featureId: updatedServiceRequest._id,
              type: NotificationType.ORDER,
            },
            featureId: updatedServiceRequest._id,
            notificationData: {
              // "customerName": customer.fullName,
            },
            ...titleAndBody,
            remarks: "",
            customer: updatedServiceRequest.customer,
            thumbnail: "",
            avatar: "",
            senderName: "O2 Click",
            notificationtype: NotificationType.ORDER,
          };

          if (fcmTokens.length > 0) sendPushNotification(notificationDetails);
          createNotification(notificationDetails);
        }
      }

      return res.status(200).send({
        success: true,
        message: "Service rejected successfully",
        result: updatedServiceRequest,
      });

    } else {
      return res.status(200).send({
        success: false,
        message:
          "Failed to reject service request. Please try again later.",
      });
    }
  } catch (e) {
    return res.status(200).send({
      success: false,
      message:
        "Failed to reject service request. Please try again later.",
    });
  }
};
