import { Response, Request } from "express";
import { ChatRoomModel } from "./../../appModule/chatModule/chatroom.model";
import { ServiceModel } from "../../appModule/serviceModule/service.model";

import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";
import { CustomerModel } from "./../../appModule/customerModule/customer.model";
import { NotificationType } from "./../../appModule/notificationModule/notification";
import {
  sendPushNotification,
  createNotification,
} from "./../../appModule/notificationModule/notification.controller";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";

export const fetchAllEmployee = async (req: Request, res: Response) => {
  try {
    const { managers, admins } = req.body;

    let conditions: any = { $or: [{ employeeType: EmployeeType.EMPLOYEE }] };

    if (managers) {
      conditions.$or.push({ employeeType: EmployeeType.MANAGER });
    }
    if (admins) {
      conditions.$or.push({ employeeType: EmployeeType.ADMIN });
    }

    const employees = await EmployeeModel.find(conditions);
    if (employees) {
      return res.status(200).send({
        message: "Services fetched successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch services",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch service requests",
      error: err,
    });
  }
};
export const assignTask = async (req: Request, res: Response) => {
  try {
    const { service_Id, employee_Id, status } = req.body;

    await WorkOrderModel.findByIdAndUpdate(
      service_Id,
      { employeeServiceStatus: status, employee: employee_Id },
      { new: true }
    );
    const workOrder = await WorkOrderModel.findById(service_Id)
      .populate("customer")
      .populate("employee");

    if (workOrder) {
      const chatRoom = await ChatRoomModel.findByIdAndUpdate(
        workOrder.chatRoomId,
        {
          employee: workOrder.employee,
        }
      );

      const customer = await CustomerModel.findById(workOrder.customer);

      if (customer) {
        const fcmTokens = customer.fcmTokens;
        const titleAndBody = {
          title: "Service update",
          body: "Your work is assigned to a representative",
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
            // "customerName": customer.fullName,
          },
          ...titleAndBody,
          remarks: "",
          customer: workOrder.customer,
          thumbnail: "",
          avatar: "",
          senderName: "O2 Click",
          notificationtype: NotificationType.ORDER,
        };

        sendPushNotification(notificationDetails);
        createNotification(notificationDetails);
      }

      return res.status(200).send({
        message: "Task assigned successfully",
        success: true,
        result: workOrder,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to assign service",
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to assign service",
      error: err,
    });
  }
};
export const fetchAssignedEmployee = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    const assignedEmployee = await EmployeeModel.findOne({ _id: id });
    if (assignedEmployee) {
      return res.status(200).send({
        message: "Fetched assigned employee information successfully",
        success: true,
        result: assignedEmployee,
      });
    } else {
      return res.status(200).send({
        message: "No information",
        success: true,
        result: assignedEmployee,
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to fetch the information",
      error: err,
    });
  }
};
export const addEmployee = async (req: any, res: Response) => {
  // try {

  //     const employee = await EmployeeModel.findOne({ accountNumber: req.body.accountNumber, phone: req.body.phone, email: req.body.email });
  //     if (employee) {
  //         return res.status(200).send({
  //             message: "Employee already exist",
  //             success: false,
  //             result: employee,
  //         });
  //     }
  //     else {
  //         req.body.accessControlList = JSON.parse(req.body.accessControlList);
  //         await EmployeeModel.create(req.body);
  //         return res.status(200).send({
  //             message: "Employee added successfully",
  //             success: true,
  //             result: employee,
  //         });
  //     }
  // } catch (err) {
  //     return res.status(400).send({
  //         success: false,
  //         message: "Failed to add employee",
  //         error: err,
  //     })
  // }
  try {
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
    var imageUrl = req.body.documents[0].fileUrl;
    const employee = await EmployeeModel.findOne({
      accountNumber: req.body.accountNumber,
      phone: req.body.phone,
      email: req.body.email,
    });
    if (employee) {
      return res.status(200).send({
        message: "Employee already exist",
        success: false,
        result: employee,
      });
    } else {
      req.body.accessControlList = JSON.parse(req.body.accessControlList);
      await EmployeeModel.create({ ...req.body, imageUrl: imageUrl });
      return res.status(200).send({
        message: "Employee added successfully",
        success: true,
        result: employee,
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(200).send({
      success: false,
      message: "Failed to create the service",
      error: error,
    });
  }
};

export const fetchEmployee = async (req: Request, res: Response) => {
  try {
    const employees = await EmployeeModel.findOne({ email: req.body.email });
    if (employees) {
      return res.status(200).send({
        message: "Services fetched successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch services",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch service requests",
      error: err,
    });
  }
};

export const fetchEmployeeDetailsWithId = async (
  req: Request,
  res: Response
) => {
  try {
    const { employeeId } = req.params;
    const workOrder = await EmployeeModel.findOne({ _id: employeeId })
      .populate("service")
      .populate("customer");

    if (workOrder) {
      return res.status(200).send({
        message: "employee details fetched with id successfully",
        success: true,
        result: workOrder,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch new workorder",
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

export const updateEmployeeDetails = async (req: any, res: Response) => {
  try {
    const { id } = req.body;
    console.log(req.body);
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

    const imageUrl = req.body.documents[0].fileUrl;
    const updatedEmployee = await EmployeeModel.findByIdAndUpdate(
      id,
      { ...req.body, imageUrl: imageUrl },
      { new: true }
    );
    if (updatedEmployee) {
      return res.status(200).send({
        message: "Employee details updated successfully",
        success: true,
        result: updatedEmployee,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update employee details",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(200).send({
      success: false,
      message: "Failed to update the service",
      error: error,
    });
  }
};

export const fetchOrderWithEmployeeId = async (req: Request, res: Response) => {
  try {
    const { _id } = req.body;

    const workorderDetails = await WorkOrderModel.find({
      employee: _id,
    }).populate("customer");
    if (workorderDetails) {
      return res.status(200).send({
        message:
          "workOrder details fetch with respect to employee id successfully",
        success: true,
        result: workorderDetails,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetchworkOrder details ",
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

export const fetchAllServices = async (req: Request, res: Response) => {
  try {
    var services = await ServiceModel.find().sort({ createdAt: 1 });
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
    console.log(error);
    return res.status(200).send({
      success: false,
      message: "Failed to fetch services",
      error: error,
    });
  }
};
