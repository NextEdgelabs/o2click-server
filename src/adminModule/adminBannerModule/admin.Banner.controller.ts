import { Response, Request } from "express";
import { uploadToS3Bucket } from "../../utils/generic/fileUpload";
import { AppConfigModel } from "../../appModule/appGeneralInfo/model/appConfig.model";
import { BannerModel } from "./../../appModule/bannerModule/banner.model";



export const fetchBanners = async (req: Request, res: Response) => {

    try {
        const banners = await BannerModel.find({});

        if (banners) {
            return res.status(200).json({
                result: banners,
                success: true,
            });

        } else {
            return res.status(200).json({
                success: false,
            });
        }

    } catch (e) {
        return res.status(200).json({
            success: false,
            error: e,
        });

    }
}

export const fetchBannersPath = async (req: Request, res: Response) => {

    try {
        const config = await AppConfigModel.find({ type: "BannerPaths" });

        if (config) {
            return res.status(200).json({
                result: config,
                success: true,
            });

        } else {
            return res.status(200).json({
                success: false,
            });
        }

    } catch (e) {
        return res.status(200).json({
            success: false,
            error: e,
        });

    }
}

export const createBanner = async (req: any, res: Response) => {
    try {
        const { link, path } = req.body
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
            const imageUrl = req.body.documents[0].fileUrl
            const newBanner = await BannerModel.create({ ...req.body, imageUrl: imageUrl });
            if (newBanner) {
                return res.status(200).send({
                    message: "banner created successfully",
                    success: true,
                    result: newBanner,
                });

            } else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to create the banner"
                });
            }
        }
        else {
            return res.status(200).send({
                success: false,
                message: "Banner is not Uploaded correctly!"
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

export const updateBanners = async (req: any, res: Response) => {
    try {
        const { link, path, id } = req.body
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
            const imageUrl = req.body.documents[0].fileUrl
            const updatedBanner = await BannerModel.findByIdAndUpdate(id, { ...req.body, imageUrl: imageUrl });
            if (updatedBanner) {
                return res.status(200).send({
                    message: "banner updated successfully",
                    success: true,
                    result: updatedBanner,
                });

            }
            else {
                return res.status(200).send({
                    success: false,
                    message: "Failed to update the banner"
                });
            }
        }
        else {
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


export const fetchBannerWithId = async (req: Request, res: Response) => {
    try {
        const { id } = req.body;
        const banner = await BannerModel.findOne({ _id: id });

        if (banner) {
            return res.status(200).send({
                message: "banner details fetched with id successfully",
                success: true,
                result: banner,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to fetch banner details"
            });

        }


    } catch (err) {
        return res.status(200).send({
            dsuccess: false,
            message: "Failed to fetch banner requests",
            error: err,
        })
    }
}

export const setBannerStatus = async (req: Request, res: Response) => {
    try {
        const { id, status } = req.body;

        const bannerStatus = await BannerModel.findByIdAndUpdate(id, { isDeleted: status }, { new: true });
        if (bannerStatus) {
            return res.status(200).send({
                message: "Status Updated successfully",
                success: true,
                result: bannerStatus,
            });

        } else {
            return res.status(200).send({
                success: false,
                message: "Failed to update status"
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