import { ObjectId } from "mongodb";
import { AppError } from "../errors/AppError.js";
import type { IEntity } from "../interfaces/IEntity.js";
import type { EntityRepository } from "../repository/EntityRepository.js";
import { validateTranslatedText } from "../validators/TranslatedText.js";

export type EntityDTO = Omit<IEntity, "_id"> & { id: string };

export class EntityService {
    constructor(private readonly entityRepository: EntityRepository) {}

    private toDTO(entity: IEntity): EntityDTO {
        const { _id, ...rest } = entity;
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

    async getAll(): Promise<EntityDTO[]> {
        try {
            const entities = await this.entityRepository.selectAllEntities();
            return entities.map((e) => this.toDTO(e));
        } catch (err: unknown) {
            console.error("[ENTITY_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async getById(id: string): Promise<EntityDTO> {
        this.validateId(id);

        try {
            const entity = await this.entityRepository.selectEntityById(id);
            if (!entity) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(entity);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[ENTITY_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async create(entityData: Record<string, unknown>): Promise<EntityDTO> {
        if (!entityData || typeof entityData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const { name, isActive, targetAudience, contribution, neighborhood, image } = entityData;

        if (typeof name !== "string" || name.trim() === "") {
            throw new AppError("VALIDATION_ERROR");
        }

        if (typeof isActive !== "boolean") {
            throw new AppError("VALIDATION_ERROR");
        }

        const validatedTargetAudience = validateTranslatedText(targetAudience);
        const validatedContribution = validateTranslatedText(contribution);

        if (neighborhood !== undefined && typeof neighborhood !== "string") {
            throw new AppError("VALIDATION_ERROR");
        }

        if (image !== undefined && typeof image !== "string") {
            throw new AppError("VALIDATION_ERROR");
        }

        const trimmedNeighborhood = typeof neighborhood === "string" ? neighborhood.trim() : "";
        const trimmedImage = typeof image === "string" ? image.trim() : "";
        const now = new Date();

        const newEntityData: Omit<IEntity, "_id"> = {
            name: name.trim(),
            targetAudience: validatedTargetAudience,
            contribution: validatedContribution,
            isActive,
            ...(trimmedNeighborhood !== "" && { neighborhood: trimmedNeighborhood }),
            ...(trimmedImage !== "" && { image: trimmedImage }),
            createdAt: now,
            updatedAt: now,
        };

        try {
            const inserted = await this.entityRepository.insertEntity(newEntityData);
            return this.toDTO(inserted);
        } catch (err: unknown) {
            console.error("[ENTITY_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async update(id: string, entityData: Record<string, unknown>): Promise<EntityDTO> {
        this.validateId(id);

        if (!entityData || typeof entityData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const updatePayload: Partial<IEntity> = {};

        if (entityData.name !== undefined) {
            if (typeof entityData.name !== "string" || entityData.name.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.name = entityData.name.trim();
        }

        if (entityData.targetAudience !== undefined) {
            updatePayload.targetAudience = validateTranslatedText(entityData.targetAudience);
        }

        if (entityData.contribution !== undefined) {
            updatePayload.contribution = validateTranslatedText(entityData.contribution);
        }

        if (entityData.isActive !== undefined) {
            if (typeof entityData.isActive !== "boolean") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.isActive = entityData.isActive;
        }

        if (entityData.neighborhood !== undefined) {
            if (typeof entityData.neighborhood !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }
            const trimmed = entityData.neighborhood.trim();
            if (trimmed !== "") {
                updatePayload.neighborhood = trimmed;
            }
        }

        if (entityData.image !== undefined) {
            if (typeof entityData.image !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }
            const trimmed = entityData.image.trim();
            if (trimmed !== "") {
                updatePayload.image = trimmed;
            }
        }

        if (Object.keys(updatePayload).length === 0) {
            throw new AppError("VALIDATION_ERROR");
        }

        updatePayload.updatedAt = new Date();

        try {
            const updated = await this.entityRepository.updateEntity(id, updatePayload);
            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(updated);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[ENTITY_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async delete(id: string): Promise<void> {
        this.validateId(id);

        try {
            const deleted = await this.entityRepository.deleteEntity(id);
            if (!deleted) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[ENTITY_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }
}