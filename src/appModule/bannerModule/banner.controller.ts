import { Response, Request } from "express";

import { BannerModel } from './banner.model'

export const fetchBanners = async (req: Request, res: Response) => {

    try {
        const banners = await BannerModel.find({ isDeleted: false });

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
