import { Response, Request, NextFunction } from "express";
import { TGUserModel } from "./tgUser.model";

export const register = async (req: Request, res: Response) => {

    try {
        console.log('Called API');

        const { fullName, email, phone, gender, dob } = req.body;


        const createdUser = await TGUserModel.create(req.body);

        console.log(createdUser);

        if (createdUser) {
            return res.status(200).send({
                message: "User created succssfully",
                success: true,
                result: createdUser,
            });

        } else {
            return res.status(200).send({
                message: "Failed to created user",
                success: false,
            });
        }


    } catch (e) {
        console.log('Error in API');
        return res.status(400).send({
            message: "Failed to create user",
            success: false,
            error: e,
        });
    }
};

export const fetchUsers = async (req: Request, res: Response) => {

    try {

        const users = await TGUserModel.find({ gender: "Female" }, { phone: 0, email: 0 });

        if (users) {
            return res.status(200).send({
                message: "Users fetched succssfully",
                success: true,
                result: users,
            });

        } else {
            return res.status(200).send({
                message: "Failed to fetch users",
                success: false,
            });
        }


    } catch (e) {
        console.log('Error in API');
        return res.status(400).send({
            message: "Failed to fetch users",
            success: false,
            error: e,
        });
    }
};