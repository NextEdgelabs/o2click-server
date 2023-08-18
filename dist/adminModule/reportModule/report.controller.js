"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchAllReport = exports.fetchSingleReport = exports.getService = exports.getOverDueCount = exports.getAccessList = exports.generateIndividualSectionReport = void 0;
const report_model_1 = require("./report.model");
const fileUpload_1 = require("../..//utils/generic/fileUpload");
const work_order_model_1 = require("../../appModule/serviceModule/work.order.model");
const employee_model_1 = require("../../appModule/employeeModule/employee.model");
var excel = require("exceljs");
const Stream = require("stream");
const socketIndex = require("../../index");
const generateIndividualSectionReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    let { fileName, startDate, endDate, type } = req.body;
    try {
        let formatedDataForExcel1 = [];
        let dataFetched1;
        if (fileName == null && fileName == undefined) {
            fileName = `new_${type}_report_${new Date().getTime()}`;
        }
        let report = yield report_model_1.ReportModel.create({
            employee: req.body.user,
            startedAt: new Date(),
            fileName: `${fileName}.xlsx`,
            status: report_model_1.ReportStatus.GENERATING,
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
                dataFetched1 = yield employee_model_1.EmployeeModel.find({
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
            var workbook1 = new excel.Workbook();
            workbook1.creator = "Me";
            workbook1.lastModifiedBy = "Me";
            workbook1.created = new Date();
            workbook1.modified = new Date();
            var sheet1 = workbook1.addWorksheet("Sheet1");
            var reColumns1 = [];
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
            workbook1.xlsx.write(stream).then(function () {
                return __awaiter(this, void 0, void 0, function* () {
                    let S3Response;
                    let reportFileData = stream;
                    yield (0, fileUpload_1.uploadToS3Bucket)(`${fileName}.xlsx`, reportFileData).then((data) => __awaiter(this, void 0, void 0, function* () {
                        S3Response = data;
                        yield report_model_1.ReportModel.findByIdAndUpdate(report._id, {
                            fileLink: S3Response.Location,
                            endedAt: new Date(),
                            status: report_model_1.ReportStatus.SUCCESS,
                        });
                        let singleReportData = yield fetchSingleReport(report._id);
                        if (singleReportData != null && singleReportData != undefined) {
                            socketIndex.ioObject.sockets.emit("report-status", singleReportData);
                        }
                    }));
                });
            });
        }
        catch (error) {
            yield report_model_1.ReportModel.findByIdAndUpdate(report._id, {
                endedAt: new Date(),
                status: report_model_1.ReportStatus.FAILED,
            });
            let singleReportData = yield fetchSingleReport(report._id);
            if (singleReportData != null && singleReportData != undefined) {
                socketIndex.ioObject.sockets.emit("report-status", singleReportData);
            }
        }
    }
    catch (error) {
        res.status(500).send({
            success: false,
        });
    }
});
exports.generateIndividualSectionReport = generateIndividualSectionReport;
function getAccessList(list) {
    let codes = "";
    for (let index = 0; index < list.length; index++) {
        const element = list[index];
        codes = codes + element + (index < list.length - 1 ? ", " : "");
    }
    return codes;
}
exports.getAccessList = getAccessList;
function getOverDueCount(info) {
    return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
        try {
            let currentDate = new Date(new Date().setHours(0, 0, 0));
            let overDueCount = yield work_order_model_1.WorkOrderModel.aggregate([
                {
                    $match: {
                        employee: info["_id"],
                        employeeDueDate: { $lt: currentDate },
                        customerServiceStatus: { $ne: work_order_model_1.ServiceStatus.COMPLETED },
                    },
                },
                {
                    $count: "count",
                }
            ]);
            console.log(overDueCount);
            if (overDueCount != null && overDueCount != undefined) {
                res(overDueCount);
            }
            else {
                res(null);
            }
        }
        catch (error) {
            res(null);
        }
    }));
}
exports.getOverDueCount = getOverDueCount;
function getService(documentList) {
    let document = "";
    for (let index = 0; index < documentList.length; index++) {
        const element = documentList[index];
        if (element["url"] != null &&
            element["url"] != undefined &&
            element["url"] != "") {
            document =
                document +
                    element["name"] +
                    (index < documentList.length - 1 ? ", " : "");
        }
    }
    return document;
}
exports.getService = getService;
function fetchSingleReport(reportId) {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((res, rej) => __awaiter(this, void 0, void 0, function* () {
            try {
                let reportDetail = yield report_model_1.ReportModel.findById(reportId).populate("employee");
                if (reportDetail != null && reportDetail != undefined) {
                    res(reportDetail);
                }
                else {
                    res(null);
                }
            }
            catch (error) {
                res(null);
            }
        }));
    });
}
exports.fetchSingleReport = fetchSingleReport;
const fetchAllReport = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        let { type, skip, limit } = req.body;
        let report = yield report_model_1.ReportModel.find({ type: type })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        res.status(200).send({
            success: true,
            result: report,
        });
    }
    catch (error) {
        res.status(500).send({
            success: false,
        });
    }
});
exports.fetchAllReport = fetchAllReport;
