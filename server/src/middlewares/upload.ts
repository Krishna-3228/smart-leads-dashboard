import multer from "multer";
import type { Request } from "express";

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB (fits under Vercel 4.5 MB request limit)

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (
    _req: Request,
    file: { mimetype: string },
    cb: (error: Error | null, acceptFile?: boolean) => void
  ) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});

export default upload;
