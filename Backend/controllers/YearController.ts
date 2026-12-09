import { AppError, ErrorCodes } from "../errors/AppError.js";
import type { YearService } from "../services/YearService.js";
import type { Request, Response } from "express";

export class YearController {
    constructor(private readonly yearService: YearService) {}

    private handleError(res: Response, err: unknown): Response {
        if (err instanceof AppError) {
            return res.status(err.status).json({
                code: err.code,
                message: err.message,
                status: err.status,
            });
        }

        console.error("[YEAR_CONTROLLER]:", err);
        return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
            code: "INTERNAL_SERVER_ERROR",
            message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
            status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
        });
    }

    async getAll(req: Request, res: Response): Promise<Response> {
        try {
            const years = await this.yearService.getAll();
            return res.status(200).json({ data: years });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async getById(req: Request, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            if (!id || typeof id !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            const yearData = await this.yearService.getById(id);
            return res.status(200).json({ data: yearData });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async getByYear(req: Request, res: Response): Promise<Response> {
        try {
            const { year } = req.params;
            if (!year || typeof year !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            const yearData = await this.yearService.getByYear(year);
            return res.status(200).json({ data: yearData });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async create(req: Request, res: Response): Promise<Response> {
        try {
            const body: unknown = req.body;
            if (!body || typeof body !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const newYear = await this.yearService.create(body as Record<string, unknown>);
            return res.status(201).json({ data: newYear });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            if (!id || typeof id !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            const body: unknown = req.body;
            if (!body || typeof body !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const updated = await this.yearService.update(id, body as Record<string, unknown>);
            return res.status(200).json({ data: updated });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        try {
            const { id } = req.params;
            if (!id || typeof id !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            await this.yearService.delete(id);
            return res.status(204).send();
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }
}