import { Response, Request, NextFunction } from "express";
import { FaqModel } from "./faq.model";

export const fetchAllFaq = async (req: Request, res: Response) => {
  try {
    let faq = await FaqModel.find().sort({ createdAt: -1 });

    res.status(200).send({
      success: true,
      result: faq,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
    });
  }
};

export const addEditFaq = async (req: any, res: Response) => {
  try {
    let faq;
    let { faqId = 0, question, answer } = req.body;

    let query: any = {
      question,
      answer,
    };

    if (faqId == 0) {
      faq = await FaqModel.create({ ...query });
    } else {
      faq = await FaqModel.findByIdAndUpdate(faqId, query, {
        new: true,
        runValidators: true,
      });
    }
    return res.status(200).json({
      success: true,
      result: faq,
    });
  } catch (error) {
    return res.status(400).json({ success: false, error: error.message });
  }
};

export const deleteFaq = async (req: any, res: Response) => {
  try {
    const { id } = req.params;

    const faq = await FaqModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (faq) {
      return res.status(200).send({
        message: "Faq deleted successfully",
        success: true,
        result: faq,
      });
    } else {
      return res.status(200).send({
        success: false,
        message: "Failed to update faq",
      });
    }
  } catch (error) {
    return res.status(200).send({
      success: false,
      message: "Failed to update the faq",
      error: error,
    });
  }
};

export const fetchFaqById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const faq = await FaqModel.findById(id);
    if (faq) {
      return res.status(200).send({
        message: "",
        success: true,
        result: faq,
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
