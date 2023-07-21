import { sign, verify } from "jsonwebtoken";
import { Response, Request, NextFunction } from "express";
import { ReportModel, ReportStatus } from "./report.model";
import { uploadToS3Bucket } from "../..//utils/generic/fileUpload";
import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
var excel = require("exceljs");
const Stream = require("stream");
const socketIndex = require("../../index");

export const generateIndividualSectionReport = async (
  req: Request,
  res: Response
) => {
  let { fileName, startDate, endDate, type } = req.body;
  try {
    let formatedDataForExcel1: any = [];
    let dataFetched1: any;

    if (fileName == null && fileName == undefined) {
      fileName = `new_${type}_report_${new Date().getTime()}`;
    }
    let report = await ReportModel.create({
      employee: req.body.user,
      startedAt: new Date(),
      fileName: `${fileName}.xlsx`,
      status: ReportStatus.GENERATING,
      type: type,
    });
    res.status(201).json({
      message: "Report created successfully",
      success: true,
      result: report,
    });
    try {
      if (startDate == undefined) {
        startDate = new Date(new Date().setHours(0, 0, 0, 0));
        endDate = new Date(new Date().setHours(23, 59, 59, 0));
      }

      if (type == "Employee") {
        dataFetched1 = await EmployeeModel.find({
          createdAt: {
            $gte: new Date(startDate),
            $lt: new Date(endDate),
          },
        });
      }

      for (let index = 0; index < dataFetched1.length; index++) {
        const logData = dataFetched1[index];

        if (type == "Employee") {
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
            overdueCount: logData["overdueCount"],
          });
        }
      }

      // Start Creating Excel File

      var workbook1 = new excel.Workbook();
      workbook1.creator = "Me";
      workbook1.lastModifiedBy = "Me";
      workbook1.created = new Date();
      workbook1.modified = new Date();
      var sheet1 = workbook1.addWorksheet("Sheet1");
      var reColumns1: any = [];
      if (type == "Employee") {
        reColumns1 = [
          { header: "Sr.No", key: "srno" },
          { header: "Name", key: "fullName" },
          { header: "Phone", key: "phone" },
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
          { header: "Assigned Task Count", key: "assignedCount" },
          { header: "Completed Task Count", key: "completedCount" },
          { header: "Overdue Task Count", key: "overdueCount" },
        ];
      }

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
  } catch (error) {
    res.status(500).send({
      success: false,
    });
  }
};

export function getAccessList(list: any) {
  let codes = "";
  for (let index = 0; index < list.length; index++) {
    const element = list[index];
    codes = codes + element + (index < list.length - 1 ? ", " : "");
  }
  return codes;
}
export function getOverDueCount(info: any) {
  return new Promise(async (res, rej) => {
    try {
      let currentDate = new Date(new Date().setHours(0, 0, 0));
      let overDueCount = await WorkOrderModel.aggregate([
        {
          $match: {
            employee: info["_id"],
            employeeDueDate: { $lt: currentDate },
            customerServiceStatus: { $ne: ServiceStatus.COMPLETED },
          },
        },
        {
          $count: "count",
        }
      ]);
      console.log(overDueCount)
      if (overDueCount != null && overDueCount != undefined) {
        res(overDueCount);
      } else {
        res(null);
      }
    } catch (error) {
      res(null);
    }
  });
}
export function getService(documentList: any) {
  let document = "";
  for (let index = 0; index < documentList.length; index++) {
    const element = documentList[index];
    if (
      element["url"] != null &&
      element["url"] != undefined &&
      element["url"] != ""
    ) {
      document =
        document +
        element["name"] +
        (index < documentList.length - 1 ? ", " : "");
    }
  }
  return document;
}
export async function fetchSingleReport(reportId: any) {
  return new Promise(async (res, rej) => {
    try {
      let reportDetail = await ReportModel.findById(reportId).populate(
        "employee"
      );
      if (reportDetail != null && reportDetail != undefined) {
        res(reportDetail);
      } else {
        res(null);
      }
    } catch (error) {
      res(null);
    }
  });
}

export const fetchAllReport = async (req: Request, res: Response) => {
  try {
    let { type, skip, limit } = req.body;
    let report = await ReportModel.find({ type: type })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).send({
      success: true,
      result: report,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
    });
  }
};
