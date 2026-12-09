import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer, { type FileFilterCallback } from "multer";
import type { Request } from "express";
import { AppError } from "../errors/AppError.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TO_EXT: Readonly<Record<string, string>> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/svg+xml": ".svg",
};

function getUploadDir(): string {
    const dir = process.env.UPLOAD_DIR?.trim();
    if (!dir) {
        throw new Error("UPLOAD_DIR is not configured in environment variables.");
    }
    const resolved = path.resolve(dir);
    fs.mkdirSync(resolved, { recursive: true });
    return resolved;
}

const storage = multer.diskStorage({
    destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
        try {
            cb(null, getUploadDir());
        } catch (err: unknown) {
            cb(err instanceof Error ? err : new Error("Failed to resolve UPLOAD_DIR"), "");
        }
    },
    filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
        const mappedExt = ALLOWED_MIME_TO_EXT[file.mimetype];
        const originalExt = path.extname(file.originalname).toLowerCase();
        const ext = mappedExt ?? originalExt;
        cb(null, `${crypto.randomUUID()}${ext}`);
    },
});

function fileFilter(
    _req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
): void {
    if (Object.prototype.hasOwnProperty.call(ALLOWED_MIME_TO_EXT, file.mimetype)) {
        cb(null, true);
        return;
    }

    cb(new AppError("VALIDATION_ERROR"));
}

export const uploadMiddleware = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
    },
});