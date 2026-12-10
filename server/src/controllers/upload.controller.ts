import { Response } from "express";
import asyncHandler from "express-async-handler";
import User from "../models/user.model";
import { AuthRequest } from "../types/auth.types";
import { convertBufferToWebpDataUrl } from "../utils/image.utils";

export const uploadImage = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const file = req.file;
    if (!file) {
      res.status(400);
      throw new Error("No file uploaded");
    }

    const webpDataUrl = await convertBufferToWebpDataUrl(file.buffer);

    if (req.user?.id) {
      await User.findByIdAndUpdate(req.user.id, { imageUrl: webpDataUrl });
    }

    res.status(200).json({
      imageUrl: webpDataUrl,
    });
  }
);
