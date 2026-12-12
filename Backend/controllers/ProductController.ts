import { AppError, ErrorCodes } from "../errors/AppError.js";
import type { ProductService } from "../services/ProductService.js";
import type { Request, Response } from "express";

export class ProductController {
    constructor(private readonly productService: ProductService) {}

    private handleError(res: Response, err: unknown): Response {
        if (err instanceof AppError) {
            return res.status(err.status).json({
                code: err.code,
                message: err.message,
                status: err.status,
            });
        }

        console.error("[PRODUCT_CONTROLLER]:", err);
        return res.status(ErrorCodes.INTERNAL_SERVER_ERROR.status).json({
            code: "INTERNAL_SERVER_ERROR",
            message: ErrorCodes.INTERNAL_SERVER_ERROR.message,
            status: ErrorCodes.INTERNAL_SERVER_ERROR.status,
        });
    }

    async getAll(req: Request, res: Response): Promise<Response> {
        try {
            const products = await this.productService.getAll();
            return res.status(200).json({ data: products });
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

            const product = await this.productService.getById(id);
            return res.status(200).json({ data: product });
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

            const created = await this.productService.create(body as Record<string, unknown>);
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

            const updated = await this.productService.update(id, body as Record<string, unknown>);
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

            await this.productService.delete(id);
            return res.status(204).send();
        } catch (err: unknown) {
            return this.handleError(res, err);
        }
    }
}