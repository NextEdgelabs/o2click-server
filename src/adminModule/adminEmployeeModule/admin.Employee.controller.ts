import { Response, Request } from "express";

import { EmployeeModel, EmployeeType } from "../../appModule/employeeModule/employee.model";
import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";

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
                message: "Failed to fetch services"
            });

        }


    } catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        })
    }
}
export const assignTask = async (req: Request, res: Response) => {

    try {
        const { service_Id, employee_Id, status } = req.body;

        await WorkOrderModel.findByIdAndUpdate(service_Id, { employeeServiceStatus: status, employee: employee_Id }, { new: true });
        const workOrder = await WorkOrderModel.findById(service_Id).populate('customer').populate('employee');

        if (workOrder) {
            return res.status(200).send({
                message: "Task assigned successfully",
                success: true,
                result: workOrder,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to assign service"
            });

        }

    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to assign service",
            error: err,
        })
    }
}
export const fetchAssignedEmployee = async (req: Request, res: Response) => {

    try {
        const { id } = req.body
        const assignedEmployee = await EmployeeModel.findOne({ _id: id })
        if (assignedEmployee) {
            return res.status(200).send({
                message: "Fetched assigned employee information successfully",
                success: true,
                result: assignedEmployee,
            });
        }
        else {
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
        })
    }
}
export const addEmployee = async (req: Request, res: Response) => {
    try {

        const employee = await EmployeeModel.findOne({ accountNumber: req.body.accountNumber, phone: req.body.phone, email: req.body.email });
        if (employee) {
            return res.status(200).send({
                message: "Employee already exist",
                success: false,
                result: employee,
            });
        }
        else {
            req.body.accessControlList = JSON.parse(req.body.accessControlList);
            await EmployeeModel.create(req.body);
            return res.status(200).send({
                message: "Employee added successfully",
                success: true,
                result: employee,
            });
        }
    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to add employee",
            error: err,
        })
    }
}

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
                message: "Failed to fetch services"
            });

        }


    } catch (err) {
        return res.status(400).send({
            dsuccess: false,
            message: "Failed to fetch service requests",
            error: err,
        })
    }
}