import { Response, Request } from "express";
import { ChatRoomModel } from "./../../appModule/chatModule/chatroom.model";
import { ServiceModel } from "../../appModule/serviceModule/service.model";
import {
  ReportModel,
  ReportType,
  ReportStatus,
} from "../reportModule/report.model";
import {
  fetchSingleReport,
  getAccessList,
  getOverDueCount,
  getService,
} from "../reportModule/report.controller";
import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import { CustomerModel } from "./../../appModule/customerModule/customer.model";
import { NotificationType } from "./../../appModule/notificationModule/notification";
import {
  sendPushNotification,
  createNotification,
} from "./../../appModule/notificationModule/notification.controller";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { String } from "aws-sdk/clients/cloudhsm";
var excel = require("exceljs");
const Stream = require("stream");
const socketIndex = require("../../index");

export const fetchAllEmployee = async (req: Request, res: Response) => {
  try {
    const { managers, admins, value, searchString } = req.body;

    let conditions: any = {
      $or: [
        {
          employeeType: EmployeeType.EMPLOYEE,
          isDeleted: false,
        },
      ],
    };

    if (managers) {
      conditions.$or.push({
        employeeType: EmployeeType.MANAGER,
        isDeleted: false,
      });
    }
    if (value == "zero") {
      conditions["assignedCount"] = 0;
    }
    if (value == "lessThen3") {
      conditions["assignedCount"] = { $lt: 3 };
    }
    if (value == "greaterThenThree") {
      conditions["assignedCount"] = { $gte: 3 };
    }

    if (admins) {
      conditions.$or.push({
        employeeType: EmployeeType.ADMIN,
        isDeleted: false,
      });
    }
    if (searchString != "") {
      conditions = { fullName: { $regex: searchString, $options: "i" } };
    }

    const employees = await EmployeeModel.find(conditions);
    if (employees) {
      return res.status(200).send({
        message: "Employee fetched successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch employee",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch Employee requests",
      error: err,
    });
  }
};
export const assignTask = async (req: Request, res: Response) => {
  try {
    const { service_Id, employee_Id, status } = req.body;

    const oldAssignedOrder = await WorkOrderModel.findByIdAndUpdate(
      service_Id,
      { employeeServiceStatus: status, employee: employee_Id }
    );

    if (oldAssignedOrder && oldAssignedOrder.employee != null) {
      const oldAssignedEmployee = await EmployeeModel.findById(
        oldAssignedOrder.employee
      );

      if (oldAssignedEmployee) {
        const titleAndBody = {
          title: "Work Reassigned",
          body: "A work order was assgined to another employee",
        };

        let notificationDetails = {
          notification: titleAndBody,
          fcmTokens: oldAssignedEmployee.fcmTokens,
          data: {
            featureId: oldAssignedOrder._id,
            type: NotificationType.ORDER,
          },
          featureId: oldAssignedOrder._id,
          notificationData: {
            // "employeeName": employee.fullName,
          },
          ...titleAndBody,
          remarks: "",
          employee: oldAssignedOrder.employee,
          thumbnail: "",
          avatar: "",
          senderName: "O2 Click",
          notificationtype: NotificationType.ORDER,
        };

        sendPushNotification(notificationDetails);
        createNotification(notificationDetails);
      }
    }

    const workOrder: any = await WorkOrderModel.findById(service_Id)
      .populate("customer")
      .populate("employee");

    if (workOrder) {
      const chatRoom = await ChatRoomModel.findByIdAndUpdate(
        workOrder.chatRoomId,
        {
          employee: workOrder.employee,
        }
      );

      const customer = workOrder.customer;
      const employee = workOrder.employee;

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

      if (employee) {
        const fcmTokens = employee.fcmTokens;
        const titleAndBody = {
          title: "New Work Received",
          body: "Tap to open",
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
          employee: workOrder.employee,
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
  try {
    req.body.documents = [];
    let imageUrl: String;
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
      imageUrl = req.body.documents[0].fileUrl;
    } else {
      imageUrl = "";
    }
    const employee = await EmployeeModel.findOne({
      $or: [
        { accountNumber: req.body.accountNumber },
        { email: req.body.email },
        { phone: req.body.phone },
      ],
    });

    if (employee) {
      return res.status(200).send({
        message:
          employee.accountNumber == req.body.accountNumber
            ? "Account number already exist"
            : employee.email == req.body.email
            ? "Email already exist "
            : employee.phone == req.body.phone
            ? "phone number already exist"
            : "",
        success: false,
        result: employee,
      });
    } else {
      if (
        req.body.accessControlList != null &&
        req.body.accessControlList != undefined
      ) {
        req.body.accessControlList = JSON.parse(req.body.accessControlList);
      }
      if (req.body.service != null && req.body.service != undefined) {
        req.body.service = JSON.parse(req.body.service);
      }
      await EmployeeModel.create({ ...req.body, imageUrl: imageUrl });
      return res.status(200).send({
        message: "Employee added successfully",
        success: true,
        result: employee,
      });
    }
  } catch (error) {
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
        message: "Employee fetched successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch employee",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch requests",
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
    let imageUrl: String;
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
    req.body.accessControlList = JSON.parse(req.body.accessControlList);
    if (req.body.employeeType == "Manager") {
      req.body.service = JSON.parse(req.body.service);
    }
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
      message: "Failed to fetchworkOrder details",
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
    return res.status(200).send({
      success: false,
      message: "Failed to fetch services",
      error: error,
    });
  }
};

export const fetchLoginUser = async (req: Request, res: Response) => {
  try {
    const employees = await EmployeeModel.findOne({
      phone: req.body.phone,
    }).populate("service");
    if (employees) {
      return res.status(200).send({
        message: "Employee fetched successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch employee",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch requests",
      error: err,
    });
  }
};

export const changeProfileImage = async (req: any, res: Response) => {
  try {
    const { id } = req.body;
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

          if (
            extension == "png" ||
            extension == "jpg" ||
            extension == "jpeg" ||
            extension == "jfif"
          ) {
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

    const employees = await EmployeeModel.findByIdAndUpdate(id, {
      imageUrl: imageUrl,
    });
    if (employees) {
      return res.status(200).send({
        message: "Employee profile image changed successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update employee profile image",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch requests",
      error: err,
    });
  }
};

export const removeProfileImage = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    const employees = await EmployeeModel.findByIdAndUpdate(id, {
      imageUrl: "",
    });
    if (employees) {
      return res.status(200).send({
        message: "Employee profile image removed successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to removed employee profile image",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch requests",
      error: err,
    });
  }
};

export const updateProfileDetails = async (req: any, res: Response) => {
  try {
    const { name, address, email, id } = req.body;
    const employees = await EmployeeModel.findByIdAndUpdate(id, {
      fullName: name,
      email: email,
      empAddress: address,
    });
    if (employees) {
      return res.status(200).send({
        message: "Employee profile details updated successfully",
        success: true,
        result: employees,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update employee profile details",
      });
    }
  } catch (err) {
    return res.status(400).send({
      dsuccess: false,
      message: "Failed to fetch requests",
      error: err,
    });
  }
};

export const changeEmployeeStatus = async (req: Request, res: Response) => {
  try {
    const { id, status } = req.body;

    const employee = await EmployeeModel.findByIdAndUpdate(
      id,
      { isDeleted: status },
      { new: true }
    );
    if (employee) {
      return res.status(200).send({
        success: true,
        result: employee,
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

export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const employee = await EmployeeModel.findByIdAndUpdate(
      id,
      { isDeleted: true, isActive: false },
      { new: true }
    );
    if (employee) {
      return res.status(200).send({
        success: true,
        result: employee,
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

export const generateEmployeeReport = async (req: Request, res: Response) => {
  try {
    let { searchedString, value, fileName } = req.body;

    let query: any = {};

    if (
      searchedString != null &&
      searchedString != undefined &&
      searchedString != "" &&
      searchedString != "NA"
    ) {
      query = {
        isDeleted: false,
        $or: [{ fullName: { $regex: searchedString, $options: "i" } }],
      };
    } else {
      query = { isDeleted: false };
    }

    if (value != null && value != undefined) {
      if (value == "zero") {
        query["assignedCount"] = 0;
      }
      if (value == "lessThen3") {
        query["assignedCount"] = { $lt: 3 };
      }
      if (value == "greaterThenThree") {
        query["assignedCount"] = { $gte: 3 };
      }
    }

    if (fileName == null && fileName == undefined) {
      let dt: any = new Date();
      fileName = `employee_report_${
        dt
          .toISOString()
          .toString("yyyyMMddHHmmss")
          .replace(/T/, " ")
          .replace(/\..+/, "")
          .split(" ")[0]
      }`;
    }
    let report = await ReportModel.create({
      employee: req.body.user,
      startedAt: new Date(),
      fileName: `${fileName}.xlsx`,
      status: ReportStatus.GENERATING,
      type: ReportType.Employee,
    });
    res.status(201).json({
      message: "Report created successfully",
      success: true,
      result: report,
    });

    try {
      let formatedDataForExcel1: any = [];
      let dataFetched1 = await EmployeeModel.find(query)
        .populate("service")
        .sort({
          createdAt: -1,
        });

      for (let index = 0; index < dataFetched1.length; index++) {
        let logData: any = dataFetched1[index];
        let currentDate = new Date(new Date().setHours(0, 0, 0));
        let overDueCount = await WorkOrderModel.aggregate([
          {
            $match: {
              employee: logData["_id"],
              employeeDueDate: { $gt: currentDate },
              customerServiceStatus: { $ne: ServiceStatus.COMPLETED },
            },
          },
          {
            $count: "count",
          },
        ]);
        formatedDataForExcel1.push({
          srno: index + 1,
          fullName: logData["fullName"],
          phone: logData["phone"],
          image: logData["imageUrl"],
          email: logData["email"],
          employeeType: logData["employeeType"],
          empAddress: logData["empAddress"],
          accessControlList: getAccessList(logData["accessControlList"]),
          service: getService(logData["service"]),
          accountHolderName: logData["accountHolderName"],
          accountNumber: logData["accountNumber"],
          bankName: logData["bankName"],
          IFSCCode: logData["IFSCCode"],
          upiId: logData["upiId"],
          completedCount: logData["completedCount"],
          assignedCount: logData["assignedCount"],
          overdueCount: overDueCount[0] ? overDueCount[0]["count"] : 0,
          failedCount: logData["failedCount"],
        });
      }
      console.log(formatedDataForExcel1);
      // Start Creating Excel File

      var workbook1 = new excel.Workbook();
      workbook1.creator = "Me";
      workbook1.lastModifiedBy = "Me";
      workbook1.created = new Date();
      workbook1.modified = new Date();
      var sheet1 = workbook1.addWorksheet("Sheet1");
      var reColumns1: any = [];

      reColumns1 = [
        { header: "Sr.No", key: "srno" },
        { header: "Name", key: "fullName" },
        { header: "Phone", key: "phone" },
        { header: "Assigned Task Count", key: "assignedCount" },
        { header: "Completed Task Count", key: "completedCount" },
        { header: "Overdue Task Count", key: "overdueCount" },
        { header: "Failed Task Count", key: "failedCount" },
        { header: "Image", key: "image" },
        { header: "Email", key: "email" },
        { header: "Employee Type", key: "employeeType" },
        { header: "Access Control List", key: "accessControlList" },
        { header: "Service Department", key: "service" },
        { header: "Account Holder Name", key: "accountHolderName" },
        { header: "Account Number", key: "accountNumber" },
        { header: "Bank Name", key: "bankName" },
        { header: "IFSC Code", key: "IFSCCode" },
        { header: "UPI Id", key: "upiId" },
      ];

      sheet1.columns = reColumns1;

      for (let index = 0; index < formatedDataForExcel1.length; index++) {
        const data = formatedDataForExcel1[index];
        sheet1.addRow(data);
      }

      const stream = new Stream.PassThrough();
      workbook1.xlsx.write(stream).then(async function () {
        let S3Response: any;

        let reportFileData = stream;
        await uploadToS3Bucket(`${fileName}.xlsx`, reportFileData).then(
          async (data) => {
            S3Response = data;
            await ReportModel.findByIdAndUpdate(report._id, {
              fileLink: S3Response.Location,
              endedAt: new Date(),
              status: ReportStatus.SUCCESS,
            });
            let singleReportData = await fetchSingleReport(report._id);
            if (singleReportData != null && singleReportData != undefined) {
              socketIndex.ioObject.sockets.emit(
                "report-status",
                singleReportData
              );
            }
          }
        );
      });
    } catch (error) {
      await ReportModel.findByIdAndUpdate(report._id, {
        endedAt: new Date(),
        status: ReportStatus.FAILED,
      });
      let singleReportData = await fetchSingleReport(report._id);
      if (singleReportData != null && singleReportData != undefined) {
        socketIndex.ioObject.sockets.emit("report-status", singleReportData);
      }
    }
  } catch (e) {
    res.status(200).json({
      success: false,
      error: e,
    });
  }
};
