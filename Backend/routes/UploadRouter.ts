import { Router, type NextFunction, type Request, type Response } from "express";
import multer from "multer";
import { authMiddleware } from "../middlewares/AuthMiddleware.js";
import { uploadMiddleware } from "../middlewares/UploadMiddleware.js";
import { AppError, ErrorCodes } from "../errors/AppError.js";

function handleUploadError(
    err: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): Response | void {
    if (!err) {
        return next();
    }

    if (err instanceof AppError) {
        return res.status(err.status).json({
            code: err.code,
            message: err.message,
            status: err.status,
        });
    }

    if (err instanceof multer.MulterError) {
        const appErr = new AppError("VALIDATION_ERROR", { cause: err });
        return res.status(appErr.status).json({
            code: appErr.code,
            message: appErr.message,
            status: appErr.status,
        });
    }

    console.error("[UPLOAD_ROUTER]:", err);
    return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
        code: "INTERNAL_SERVER_ERROR",
        message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
        status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
    });
}

export function createUploadRouter(): Router {
    const router = Router();

    router.post(
        "/",
        authMiddleware,
        uploadMiddleware.single("file"),
        handleUploadError,
        (req: Request, res: Response): Response => {
            if (!req.file) {
                const err = new AppError("VALIDATION_ERROR");
                return res.status(err.status).json({
                    code: err.code,
                    message: err.message,
                    status: err.status,
                });
            }

            const url = `/uploads/${req.file.filename}`;
            return res.status(201).json({
                data: { url },
            });
        }
    );

    return router;
}