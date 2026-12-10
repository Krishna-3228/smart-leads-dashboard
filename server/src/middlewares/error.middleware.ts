import {
  Request,
  Response,
  NextFunction,
} from "express";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(err);

  let statusCode =
    res.statusCode === 200
      ? 500
      : res.statusCode;

  if (
    err?.name === "MulterError" ||
    err?.message === "Only image files are allowed"
  ) {
    statusCode = 400;
  }

  const message =
    err?.code === "LIMIT_FILE_SIZE"
      ? "Image size must be 4 MB or less"
      : err?.message || "Server Error";

  res.status(statusCode).json({
    message,
  });
};
