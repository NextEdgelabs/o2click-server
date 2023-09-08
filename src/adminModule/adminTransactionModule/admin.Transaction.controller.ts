import { Response, Request } from "express";
import { TransactionModel } from "../../appModule/transactionModule/transaction.model";

export const fetchAllTransaction = async (req: Request, res: Response) => {
  try {
    const { filterObject, skip, limit } = req.body;
    var start = new Date();
    start.setHours(0, 0, 0, 0);

    var end = new Date();
    end.setHours(23, 59, 59, 999);
    let conditions: any = {};

    if (filterObject != null && filterObject != undefined) {
      if (
        filterObject["service_id"] != null &&
        filterObject["service_id"] != ""
      ) {
        conditions["service"] = filterObject["service_id"];
      }
      if (
        filterObject["TransactionStatus"] != null &&
        filterObject["TransactionStatus"] != ""
      ) {
        conditions["transactionStatus"] = filterObject["TransactionStatus"];
      }
      if (
        filterObject["amountStatus"] != null &&
        filterObject["amountStatus"] != ""
      ) {
        conditions["transactionType"] = filterObject["amountStatus"];
      }
      if (
        filterObject["fromOrTo"] != null &&
        filterObject["fromOrTo"] != ""
      ) {
        if (filterObject["fromOrTo"] == "User") {
          conditions["customer"] = { $exists: 1 };
        }
        if (filterObject["fromOrTo"] == "Employee") {
          conditions["employee"] = { $exists: 1 };
        }
      }
      if (filterObject["today"] != null && filterObject["today"] != "") {
        conditions["createdAt"] = { $gte: start, $lt: end };
      }
      if (filterObject["date"] != null && filterObject["date"] != "") {
        var start = new Date(filterObject["date"]);
        start.setHours(0, 0, 0, 0);
  
        var end = new Date(filterObject["date"]);
        end.setHours(23, 59, 59, 999);
  
        conditions["createdAt"] = { $gte: start, $lt: end }  
      }
      if (
        filterObject["amountRange"] != null &&
        filterObject["amountRange"] != ""
      ) {
        if (filterObject["amountRange"] == "moreThan1200") {
          conditions["totalAmount"] = { $gt: 1200 };
        }
        if (filterObject["amountRange"] == "1000-1200") {
          conditions["totalAmount"] = { $gt: 1000, $lte: 1200 };
        }
        if (filterObject["amountRange"] == "400-1000") {
          conditions["totalAmount"] = { $gt: 400, $lte: 1000 };
        }
        if (filterObject["amountRange"] == "lessThan400") {
          conditions["totalAmount"] = { $lt: 400 };
        }
      }
    }
    const services = await TransactionModel.find(conditions)
    .limit(limit).skip(skip)
      .populate("customer")
      .populate("service")
      .populate("employee");

    if (services) {
      return res.status(200).send({
        message: "Transaction fetched successfully",
        success: true,
        result: services,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch transaction",
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to fetch transaction",
      error: error,
    });
  }
};

export const fetchTransactionDetailsWithId = async (
  req: Request,
  res: Response
) => {
  try {
    const { transactionID } = req.params;
    const transaction = await TransactionModel.findOne({ _id: transactionID })
      .populate("service")
      .populate("customer")
      .populate("employee");

    if (transaction) {
      return res.status(200).send({
        message: "Transcation details fetched with id successfully",
        success: true,
        result: transaction,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to fetch new transaction",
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
