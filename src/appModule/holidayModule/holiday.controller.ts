import { Response, Request } from "express";
import { HolidayModel } from "./holiday.model";


export const createHolidays = async (req: any, res: Response) => {

    try {

        const newHoildays = await HolidayModel.insertMany(req.body);

        if (newHoildays) {
            return res.status(200).send({
                message: "Holidays created successfully",
                success: true,
                result: newHoildays,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to create holidays"
            });
        }

    } catch (e) {
        return res.status(200).send({
            success: false,
            message: "Failed to create holidays",
            error: e,
        });
    }
}


export const removeHoliday = async (req: any, res: Response) => {

    try {

        const { holiday_id } = req.body;
        const removedHoliday = await HolidayModel.findByIdAndRemove(holiday_id);

        if (removedHoliday) {
            return res.status(200).send({
                message: "Holiday removed successfully",
                success: true,
                result: removedHoliday,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to remove holiday"
            });
        }

    } catch (e) {
        return res.status(200).send({
            success: false,
            message: "Failed to remove holiday",
            error: e,
        });
    }
}
