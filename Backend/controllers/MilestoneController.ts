import { AppError, ErrorCodes } from "../errors/AppError.js";
import type { MilestoneService } from "../services/MilestoneService.js";
import type { Request, Response } from "express";

export class MilestoneController {
    constructor(private readonly milestoneService: MilestoneService) {}

    private handleError(res: Response, err: unknown): Response {
        if (err instanceof AppError) {
            return res.status(err.status).json({
                code: err.code,
                message: err.message,
                status: err.status,
            });
        }

        console.error("[MILESTONE_CONTROLLER]:", err);
        return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
            code: "INTERNAL_SERVER_ERROR",
            message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
            status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
        });
    }

    async getAll(_req: Request, res: Response): Promise<Response> {
        try {
            const milestones = await this.milestoneService.getAll();
            return res.status(200).json({ data: milestones });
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

            const created = await this.milestoneService.create(body as Record<string, unknown>);
            return res.status(201).json({ data: created });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async update(req: Request, res: Response): Promise<Response> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            const body: unknown = req.body;
            if (!body || typeof body !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const updated = await this.milestoneService.update(id, body as Record<string, unknown>);
            return res.status(200).json({ data: updated });
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }

    async delete(req: Request, res: Response): Promise<Response> {
        try {
            const id = req.params.id;
            if (!id || typeof id !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }

            await this.milestoneService.delete(id);
            return res.status(204).send();
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }
}