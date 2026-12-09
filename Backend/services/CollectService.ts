import { ObjectId } from "mongodb";
import { AppError } from "../errors/AppError.js";
import type { ICollectPoint } from "../interfaces/ICollect.js";
import type { CollectRepository } from "../repository/CollectRepository.js";

export type CollectPointDTO = Omit<ICollectPoint, "_id"> & { id: string };

export class CollectService {
    constructor(private readonly collectRepository: CollectRepository) {}

    private toDTO(point: ICollectPoint): CollectPointDTO {
        const { _id, ...rest } = point;
        return {
            ...rest,
            id: _id ? _id.toString() : "",
        };
    }

    private validateId(id: string): void {
        if (!id || typeof id !== "string" || !ObjectId.isValid(id)) {
            throw new AppError("VALIDATION_ERROR");
        }
    }

    private validateCoordinates(lat: unknown, lng: unknown): { lat?: number; lng?: number } {
        const hasLat = lat !== undefined;
        const hasLng = lng !== undefined;

        if (!hasLat && !hasLng) {
            return {};
        }

        if (
            !hasLat ||
            !hasLng ||
            typeof lat !== "number" ||
            !Number.isFinite(lat) ||
            lat < -90 ||
            lat > 90 ||
            typeof lng !== "number" ||
            !Number.isFinite(lng) ||
            lng < -180 ||
            lng > 180
        ) {
            throw new AppError("VALIDATION_ERROR");
        }

        return { lat, lng };
    }

    async getAll(): Promise<CollectPointDTO[]> {
        try {
            const points = await this.collectRepository.selectAllCollect();
            return points.map((p) => this.toDTO(p));
        } catch (error: unknown) {
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async getById(id: string): Promise<CollectPointDTO> {
        this.validateId(id);

        try {
            const point = await this.collectRepository.selectCollectById(id);
            if (!point) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(point);
        } catch (error: unknown) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async create(collectData: Record<string, unknown>): Promise<CollectPointDTO> {
        if (!collectData || typeof collectData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const { name, address, hours, isActive, neighborhood, lat, lng } = collectData;

        if (
            typeof name !== "string" ||
            name.trim() === "" ||
            typeof address !== "string" ||
            address.trim() === "" ||
            typeof hours !== "string" ||
            hours.trim() === "" ||
            typeof isActive !== "boolean"
        ) {
            throw new AppError("VALIDATION_ERROR");
        }

        if (neighborhood !== undefined && typeof neighborhood !== "string") {
            throw new AppError("VALIDATION_ERROR");
        }

        const coords = this.validateCoordinates(lat, lng);
        const now = new Date();

        const newPoint: Omit<ICollectPoint, "_id"> = {
            name: name.trim(),
            address: address.trim(),
            hours: hours.trim(),
            isActive,
            ...(typeof neighborhood === "string" &&
                neighborhood.trim() !== "" && { neighborhood: neighborhood.trim() }),
            ...coords,
            createdAt: now,
            updatedAt: now,
        };

        try {
            const inserted = await this.collectRepository.insertCollect(newPoint);
            return this.toDTO(inserted);
        } catch (error: unknown) {
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async update(id: string, collectData: Record<string, unknown>): Promise<CollectPointDTO> {
        this.validateId(id);

        if (!collectData || typeof collectData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const updatePayload: Partial<ICollectPoint> = {};

        if (collectData.name !== undefined) {
            if (typeof collectData.name !== "string" || collectData.name.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.name = collectData.name.trim();
        }

        if (collectData.address !== undefined) {
            if (typeof collectData.address !== "string" || collectData.address.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.address = collectData.address.trim();
        }

        if (collectData.hours !== undefined) {
            if (typeof collectData.hours !== "string" || collectData.hours.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.hours = collectData.hours.trim();
        }

        if (collectData.isActive !== undefined) {
            if (typeof collectData.isActive !== "boolean") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.isActive = collectData.isActive;
        }

        if (collectData.neighborhood !== undefined) {
            if (typeof collectData.neighborhood !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }
            if (collectData.neighborhood.trim() !== "") {
                updatePayload.neighborhood = collectData.neighborhood.trim();
            }
        }

        if (collectData.lat !== undefined || collectData.lng !== undefined) {
            const coords = this.validateCoordinates(collectData.lat, collectData.lng);
            Object.assign(updatePayload, coords);
        }

        updatePayload.updatedAt = new Date();

        try {
            const updated = await this.collectRepository.updateCollect(id, updatePayload);
            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(updated);
        } catch (error: unknown) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async delete(id: string): Promise<void> {
        this.validateId(id);

        try {
            const deleted = await this.collectRepository.deleteCollect(id);
            if (!deleted) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
        } catch (error: unknown) {
            if (error instanceof AppError) {
                throw error;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }
}