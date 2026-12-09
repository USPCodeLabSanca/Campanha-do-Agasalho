import { AppError, ErrorCodes } from "../errors/AppError.js";
import type { ICollectPoint } from "../interfaces/ICollect.js";
import type { CollectService } from "../services/CollectService.js";
import type { Request, Response } from "express";

export class CollectController {
    constructor(private readonly collectService: CollectService) {}

    private handleError(res: Response, err: unknown): Response {
        if (err instanceof AppError) {
            return res.status(err.status).json({
                code: err.code,
                message: err.message,
                status: err.status,
            });
        }

        console.error("[COLLECT_CONTROLLER]:", err);
        return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
            code: "INTERNAL_SERVER_ERROR",
            message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
            status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
        });
    }

    async getAll(req: Request, res: Response): Promise<Response> {
        try {
            const points = await this.collectService.getAll();
            return res.status(200).json({ data: points });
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

            const point = await this.collectService.getById(id);
            return res.status(200).json({ data: point });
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

            const raw = body as Record<string, unknown>;
            const collectData: Omit<ICollectPoint, "_id" | "createdAt" | "updatedAt"> = {
                name: raw.name as string,
                address: raw.address as string,
                hours: raw.hours as string,
                isActive: raw.isActive as boolean,
                ...(raw.neighborhood !== undefined && { neighborhood: raw.neighborhood as string }),
                ...(raw.lat !== undefined && { lat: raw.lat as number }),
                ...(raw.lng !== undefined && { lng: raw.lng as number }),
            };

            const created = await this.collectService.create(collectData);
            return res.status(201).json({ data: created });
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

            const raw = body as Record<string, unknown>;
            const updated = await this.collectService.update(id, raw);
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

            await this.collectService.delete(id);
            return res.status(204).send();
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }
}