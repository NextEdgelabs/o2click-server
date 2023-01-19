import { Response, Request } from "express";
import { CustomerModel } from "../../appModule/customerModule/customer.model";
import { WorkOrderModel } from "../../appModule/serviceModule/work.order.model";

export const fetchAllUsers = async (req: Request, res: Response) => {
  try {
    const { searchString } = req.body;
    if (searchString == "") {
      var users = await CustomerModel.find().sort({ createdAt: 1 });
    } else {
      var users = await CustomerModel.find({
        $or: [
          { fullName: { $regex: searchString, $options: "i" } },
          { "addresses.landmark": { $regex: searchString, $options: "i" } },
          { "addresses.residence": { $regex: searchString, $options: "i" } },
          { "addresses.city": { $regex: searchString, $options: "i" } },
          { "addresses.state": { $regex: searchString, $options: "i" } },
          { "addresses.pincode": { $regex: searchString, $options: "i" } },
        ],
      });
    }
    if (users) {
      return res.status(200).send({
        message: "User fetched successfully",
        success: true,
        result: users,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch users",
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to fetch user",
      error: error,
    });
  }
};

export const fetchUserWithId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await CustomerModel.findById(id);
    if (user) {
      return res.status(200).send({
        message: "",
        success: true,
        result: user,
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

export const fetchUserEnrollService = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    const enrolledService = await WorkOrderModel.find({ customer: id })
      .sort({ createdAt: 1 })
      .populate("service")
      .populate("employee");
    if (enrolledService) {
      return res.status(200).send({
        message: "Fetched services successfully",
        success: true,
        result: enrolledService,
      });
    } else {
      return res.status(200).send({
        message: "No services found",
        success: true,
        result: enrolledService,
      });
    }
  } catch (err) {
    return res.status(400).send({
      success: false,
      message: "Failed to fetch the services",
      error: err,
    });
  }
};
