import { AppError, ErrorCodes } from "../errors/AppError.js";
import type { ContactService } from "../services/ContactService.js";
import type { Request, Response } from "express";

export class ContactController {
    constructor(private readonly contactService: ContactService) {}

    private handleError(res: Response, err: unknown): Response {
        if (err instanceof AppError) {
            return res.status(err.status).json({
                code: err.code,
                message: err.message,
                status: err.status,
            });
        }

        console.error("[CONTACT_CONTROLLER]:", err);
        return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
            code: "INTERNAL_SERVER_ERROR",
            message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
            status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
        });
    }

    async get(_req: Request, res: Response): Promise<Response> {
        try {
            const contact = await this.contactService.get();
            return res.status(200).json({ data: contact });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async upsert(req: Request, res: Response): Promise<Response> {
        try {
            const body: unknown = req.body;
            if (!body || typeof body !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const updated = await this.contactService.upsert(body as Record<string, unknown>);
            return res.status(200).json({ data: updated });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }
}