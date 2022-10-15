import { Response, Request } from "express";
import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import { TransactionModel } from "../../appModule/transactionModule/transaction.model";
import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import { UserModel } from "../../appModule/user/User";
import { CustomerModel } from "../../appModule/customerModule/customer.model";

export const fetchDashboardData = async (req: Request, res: Response) => {
  try {
    let { user, accessUserRole } = req.body;

    const today = new Date();
    today.getFullYear();
    today.getMonth();

    var start = new Date();
    start.setHours(0,0,0,0);

    var end = new Date();
    end.setHours(23,59,59,999);

    const startDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      1,
      0,
      0,
      0,
      0
    );
    const endDate = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0,
      23,
      59,
      59,
      0
    );
    let workOrderCondition: any = {};
    let employeeCondition: any = { employeeType: { $ne: EmployeeType.ADMIN } };
    let orderCondition: any = { createdAt: { $gt: startDate, $lt: endDate } };
    let completeCondition:any = {customerServiceStatus: ServiceStatus.COMPLETED};
    let pendingCondition:any = {customerServiceStatus: ServiceStatus.PENDING};

    if (accessUserRole != "Admin") {
      workOrderCondition.manager = user;
      employeeCondition.employeeType = EmployeeType.EMPLOYEE;
      orderCondition.manager = user;
      pendingCondition.manager = user
      completeCondition.manager = user;
    }
    const workOrders = await WorkOrderModel.find(workOrderCondition).countDocuments();
    const employees = await EmployeeModel.find(employeeCondition).countDocuments();
    const users = await CustomerModel.find({isDeleted: false,}).countDocuments();
    const pending = await WorkOrderModel.find(pendingCondition).countDocuments();
    const completed = await WorkOrderModel.find(completeCondition).countDocuments();
    const order = await WorkOrderModel.find(orderCondition).countDocuments();
    const todaysOrder = await WorkOrderModel.find({createdAt: {$gte: start, $lt: end}}).countDocuments();
    const revenue = await TransactionModel.aggregate([
        {
          $group:
          {
            _id:"$transactionType",
            totalAmount:{ $sum: "$cashAmount"}
          }
        }
    ]);console.log(revenue)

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
          revenue:revenue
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
