import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { ServiceModel } from "../../appModule/serviceModule/service.model";
import { initializeTransaction } from "./../../appModule/transactionModule/transaction.controller";
import { TransactionMedium, WorkOrderModel } from "./../../appModule/serviceModule/work.order.model";
import { TransactionFor, TransactionType, TransactionStatus as TTS, } from "./../../appModule/transactionModule/transaction.model";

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
  const { workOrderId, withdrawal } = req.body;

  // const existingServiceRequest = await WorkOrderModel.findById(workOrderId);

  // if (!existingServiceRequest) {
  //   return res.status(200).send({
  //     success: false,
  //     message: "Failed to reject & refund order",
  //   });
  // }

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

};
