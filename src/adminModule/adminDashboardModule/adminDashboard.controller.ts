import { Response, Request, json } from "express";
import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import {
  TransactionModel,
  TransactionType,
} from "../../appModule/transactionModule/transaction.model";
import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import { UserModel } from "../../appModule/user/User";
import { CustomerModel } from "../../appModule/customerModule/customer.model";

export const fetchDashboardData = async (req: Request, res: Response) => {
  try {
    let { user, accessUserRole, startDate, endDate } = req.body;

    const today = new Date();
    today.getFullYear();
    today.getMonth();

    var start = new Date();
    start.setHours(0, 0, 0, 0);

    var end = new Date();
    end.setHours(23, 59, 59, 999);

    const monthStartDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      1,
      0,
      0,
      0,
      0
    );
    const monthEndDate = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
      23,
      59,
      59,
      0
    );

    let workOrderCondition: any = {};
    let revenueConditon: any = {};
    let employeeCondition: any = { employeeType: { $ne: EmployeeType.ADMIN } };
    let orderCondition: any = {
      createdAt: { $gt: monthStartDate, $lt: monthEndDate },
    };
    // let orderCondition: any = {};
    let userCondition: any = { isDeleted: false };
    let completeCondition: any = {
      customerServiceStatus: ServiceStatus.COMPLETED,
    };
    let pendingCondition: any = {
      customerServiceStatus: ServiceStatus.PENDING,
    };

    if (
      startDate != null &&
      startDate != undefined &&
      (endDate == null || endDate == undefined)
    ) {
      workOrderCondition["createdAt"] = { $gte: new Date(startDate) };
      employeeCondition["createdAt"] = { $gte: new Date(startDate) };
      userCondition["createdAt"] = { $gte: new Date(startDate) };
      revenueConditon["createdAt"] = { $gte: new Date(startDate) };
    } else if (
      endDate != null &&
      endDate != undefined &&
      (startDate == null || startDate == undefined)
    ) {
      workOrderCondition["createdAt"] = { $lt: new Date(endDate) };
      employeeCondition["createdAt"] = { $lt: new Date(endDate) };
      userCondition["createdAt"] = { $lt: new Date(endDate) };
      revenueConditon["createdAt"] = { $lt: new Date(endDate) };
    } else if (
      endDate != null &&
      endDate != undefined &&
      startDate != null &&
      startDate != undefined
    ) {
      workOrderCondition["createdAt"] = {
        $gte: new Date(startDate),
        $lt: new Date(endDate),
      };
      employeeCondition["createdAt"] = {
        $gte: new Date(startDate),
        $lt: new Date(endDate),
      };
      revenueConditon["createdAt"] = {
        $gte: new Date(startDate),
        $lt: new Date(endDate),
      };
      userCondition["createdAt"] = {
        $gte: new Date(startDate),
        $lt: new Date(endDate),
      };
    }
    if (accessUserRole != "Admin") {
      workOrderCondition.manager = user;
      employeeCondition.employeeType = EmployeeType.EMPLOYEE;
      orderCondition.manager = user;
      pendingCondition.manager = user;
      completeCondition.manager = user;
    }
    const workOrders = await WorkOrderModel.find(
      workOrderCondition
    ).countDocuments();
    const employees = await EmployeeModel.find(
      employeeCondition
    ).countDocuments();
    const users = await CustomerModel.find(userCondition).countDocuments();
    const pending = await WorkOrderModel.find(
      pendingCondition
    ).countDocuments();
    const completed = await WorkOrderModel.find(
      completeCondition
    ).countDocuments();
    const order = await WorkOrderModel.find(orderCondition).countDocuments();
    const todaysOrder = await WorkOrderModel.find({
      createdAt: { $gte: start, $lt: end },
    }).countDocuments();
    const revenue = await TransactionModel.aggregate([
      {
        $match: { ...revenueConditon },
      },
      {
        $group: {
          _id: "$transactionType",
          totalAmount: { $sum: "$cashAmount" },
        },
      },
    ]);

    if (
      workOrders ||
      employees ||
      users ||
      pending ||
      completed ||
      order ||
      todaysOrder ||
      revenue
    ) {
      return res.status(200).send({
        message: "Dashboard details fetched successfully",
        success: true,
        result: {
          workorders: workOrders,
          employees: employees,
          users: users,
          order: order,
          pending: pending,
          completed: completed,
          todaysOrder: todaysOrder,
          revenue: revenue,
        },
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch dashboard details",
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};

export const fetchRevenueData = async (req: any, res: Response) => {
  try {
    const { start, end } = req.body;
    var startDate = new Date(start);
    var endDate = new Date(end);
    var finalRevenue = [];
    var graphFeed = [];

    const debitTransaction = await TransactionModel.aggregate([
      {
        $match: {
          transactionType: TransactionType.DEBIT,
          createdAt: { $gt: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              date: "$createdAt",
              format: "%Y-%m-%d",
            },
          },
          amount: { $sum: "$cashAmount" },
        },
      },
    ]).sort({ _id: 1 });
    const creditTransaction = await TransactionModel.aggregate([
      {
        $match: {
          transactionType: TransactionType.CREDIT,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              date: "$createdAt",
              format: "%Y-%m-%d",
            },
          },
          amount: { $sum: "$cashAmount" },
        },
      },
    ]).sort({ _id: 1 });

    for (let i = 0; i < debitTransaction.length; i++) {
      finalRevenue.push(debitTransaction[i]);
    }
    for (let i = 0; i < creditTransaction.length; i++) {
      let isExists = false;
      for (let j = 0; j < finalRevenue.length; j++) {
        if (creditTransaction[i]._id == finalRevenue[j]._id) {
          isExists = true;
          finalRevenue[j].amount =
            finalRevenue[j].amount - creditTransaction[i].amount;
        }
      }
      if (!isExists) {
        finalRevenue.push(debitTransaction[i]);
      }
    }

    for (let i = startDate; i < endDate; i.setDate(i.getDate() + 1)) {
      let isExists = false;
      for (let j = 0; j < finalRevenue.length; j++) {
        if (i.toLocaleDateString("en-CA") == finalRevenue[j]._id) {
          isExists = true;
          graphFeed.push(finalRevenue[j]);
        }
      }
      if (!isExists) {
        graphFeed.push({ _id: i.toLocaleDateString("en-CA"), amount: 0 });
      }
    }
    if (debitTransaction) {
      return res.status(200).send({
        message: "Revenue data fetched successfully",
        success: true,
        result: graphFeed,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch revenue data ",
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to fetch requests",
      error: err,
    });
  }
};

export const fetchTaskData = async (req: any, res: Response) => {
  try {
    const { start, end } = req.body;
    var startDate = new Date(start);
    var endDate = new Date(end);
    var graphFeed = [];
    const task = await WorkOrderModel.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              date: "$createdAt",
              format: "%Y-%m-%d",
            },
          },
          count: { $sum: 1 },
        },
      },
    ]).sort({ _id: 1 });

    for (let i = startDate; i < endDate; i.setDate(i.getDate() + 1)) {
      let isExists = false;
      for (let j = 0; j < task.length; j++) {
        if (i.toLocaleDateString("en-CA") == task[j]._id) {
          isExists = true;
          graphFeed.push(task[j]);
        }
      }
      if (!isExists) {
        graphFeed.push({ _id: i.toLocaleDateString("en-CA"), count: 0 });
      }
    }

    if (task) {
      return res.status(200).send({
        message: "Task data fetched successfully",
        success: true,
        result: graphFeed,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch task data ",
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
