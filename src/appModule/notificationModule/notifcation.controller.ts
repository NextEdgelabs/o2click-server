import { NextFunction } from "express";


export const fetchUserNotifications = async (
    req : any,
    res : Response,
    next: NextFunction
) => {
     
    try {
        const {user , toSkip , limit } = req.body;

    
    } catch(error)  {
        
        throw(error);

    }

}