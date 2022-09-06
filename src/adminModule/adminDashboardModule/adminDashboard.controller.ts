import { Response, Request } from "express";
import {
  ServiceStatus,
  TransactionStatus,
  WorkOrderModel,
} from "../../appModule/serviceModule/work.order.model";
import {
  EmployeeModel,
  EmployeeType,
} from "../../appModule/employeeModule/employee.model";
import { UserModel } from "../../appModule/user/User";
import { CustomerModel } from "../../appModule/customerModule/customer.model";

export const fetchDashboardData = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.getFullYear();
    today.getMonth();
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
    const workOrders = await WorkOrderModel.find({}).countDocuments();
    const employees = await EmployeeModel.find({
      EmployeeType: { $ne: EmployeeType.ADMIN },
    }).countDocuments();
    const users = await CustomerModel.find({ isDeleted: false }).countDocuments();
    const pending = await WorkOrderModel.find({
      customerServiceStatus: ServiceStatus.PENDING,
    }).countDocuments();
    const completed = await WorkOrderModel.find({
      customerServiceStatus: ServiceStatus.COMPLETED,
    }).countDocuments();
    const order = await WorkOrderModel.find({
      createdAt: { $gt: startDate, $lt: endDate },
    }).countDocuments();
    const todaysOrder = await WorkOrderModel.find({
      createdAt: today,
    }).countDocuments();

    if (workOrders || employees || users || pending || completed || order || todaysOrder) {
      return res.status(200).send({
        message: "Services fetched successfully",
        success: true,
        result: {
          workorders: workOrders,
          employees: employees,
          users: users,
          order: order,
          pending: pending,
          completed: completed,
          todaysOrder: todaysOrder
        },
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch services",
      });
    }
  } catch (e) {
    return res.status(200).json({
      success: false,
      error: e,
    });
  }
};
