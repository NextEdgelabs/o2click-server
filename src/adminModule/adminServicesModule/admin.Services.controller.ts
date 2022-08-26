import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { ServiceModel } from "../../appModule/serviceModule/service.model";

export const fetchAllServices = async (req: Request, res: Response) => {
    try {

        const services = await ServiceModel.find().sort({ createdAt: 1 });

        if (services) {
            return res.status(200).send({
                message: "Services fetched successfully",
                success: true,
                result: services,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch services"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to fetch services",
            error: error,
        });
    }
}

export const AddServices = async (req: any, res: Response) => {
    try {
        const { express, normal, description, name } = req.body
        req.body.documents = [];
        req.body.audioNotes = [];

        if (req.files != null) {

            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {

                    let S3Response: any;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;

                    await uploadToS3Bucket(fileName, fileData).then(async (data) => {
                        S3Response = data;
                    });

                    let extension = fileName.split(".")[fileName.split(".").length - 1];

                    if (extension == 'mp3') {
                        req.body.audioNotes.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });

                    } else {
                        req.body.documents.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });
                    }
                }
            }
        }
        const price = {
            'normal': normal,
            'express': express
        };
        const imageUrl = req.body.documents[0].fileUrl
        const newService = await ServiceModel.create({ ...req.body, price: price, imageUrl:imageUrl });
        if (newService) {
            return res.status(200).send({
                message: "Service created successfully",
                success: true,
                result: newService,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to create the service"
            });
        }

    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to create the service",
            error: error,
        });
    }
}


export const updateServices = async (req: any, res: Response) => {
    try {
        const { name, description ,express, normal, id} = req.body
        req.body.documents = [];
        req.body.audioNotes = [];

        if (req.files != null) {

            if (req.files == null ? 0 : Object.keys(req.files).length > 0) {
                for (const key in req.files) {

                    let S3Response: any;
                    let fileName = `${req.files[key].name}`;
                    let fileData = req.files[key].data;

                    await uploadToS3Bucket(fileName, fileData).then(async (data) => {
                        S3Response = data;
                    });

                    let extension = fileName.split(".")[fileName.split(".").length - 1];

                    if (extension == 'mp3') {
                        req.body.audioNotes.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });

                    } else {
                        req.body.documents.push({
                            "name": req.files[key].name,
                            "fileUrl": S3Response!.Location
                        });
                    }
                }
            }
            const price = {
                'normal': parseInt(normal),
                'express': parseInt(express)
            };
            const imageUrl = req.body.documents[0].fileUrl
            const updatedService = await ServiceModel.findByIdAndUpdate(id, { ...req.body, price: price, imageUrl:imageUrl }, { new: true });
            if (updatedService) {
                return res.status(200).send({
                    message: "Service Updated successfully",
                    success: true,
                    result: updatedService,
                });
    
            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update service"
                });
    
            }
        }
        else{
            return res.status(200).send({
                success: false,
                message: "Banner is not Uploaded correctly!"
            });
        }
    } catch (error) {
        console.log(error);
        return res.status(200).send({
            success: false,
            message: "Failed to update the service",
            error: error,
        });
    }
}

export const setServiceStatus = async (req: Request, res: Response) => {
    try {
        const { id, status, isDeletedCompletely } = req.body;

        const updatedService = await ServiceModel.findByIdAndUpdate(id, { isDeleted: status, isDeletedCompletely:isDeletedCompletely }, { new: true });
        if (updatedService) {
            return res.status(200).send({
                message: "Service Updated successfully",
                success: true,
                result: updatedService,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to update service"
            });

        }

    } catch (err) {
        return res.status(400).send({
            success: false,
            message: "Failed to update service",
            error: err,
        })
    }
}