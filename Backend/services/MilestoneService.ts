import { ObjectId } from "mongodb";
import { AppError } from "../errors/AppError.js";
import type { IMilestone } from "../interfaces/IMilestone.js";
import type { ITranslatedText } from "../interfaces/ITranslatedText.js";
import type { MilestoneRepository } from "../repository/MilestoneRepository.js";
import { validateTranslatedText } from "../validators/TranslatedText.js";

export type MilestoneDTO = Omit<IMilestone, "_id"> & { id: string };

const MIN_YEAR = 1900;
const MAX_YEAR = 2100;

export class MilestoneService {
    constructor(private readonly milestoneRepository: MilestoneRepository) {}

    private toDTO(record: IMilestone): MilestoneDTO {
        const { _id, ...rest } = record;
        return {
            ...rest,
            id: _id ? _id.toString() : "",
        };
    }

    private parseObjectId(id: string): ObjectId {
        if (!ObjectId.isValid(id)) {
            throw new AppError("VALIDATION_ERROR");
        }
        return new ObjectId(id);
    }

    private validateYear(value: unknown): number {
        if (typeof value !== "number" || !Number.isInteger(value)) {
            throw new AppError("VALIDATION_ERROR");
        }
        if (value < MIN_YEAR || value > MAX_YEAR) {
            throw new AppError("VALIDATION_ERROR");
        }
        return value;
    }

    private validatePayload(data: Record<string, unknown>): {
        year: number;
        title: ITranslatedText;
        description: ITranslatedText;
    } {
        if (!data || typeof data !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const year = this.validateYear(data.year);
        const title = validateTranslatedText(data.title);
        const description = validateTranslatedText(data.description);

        return { year, title, description };
    }

    async getAll(): Promise<MilestoneDTO[]> {
        try {
            const milestones = await this.milestoneRepository.selectAll();
            return milestones.map((item: IMilestone): MilestoneDTO => this.toDTO(item));
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[MILESTONE_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async create(data: Record<string, unknown>): Promise<MilestoneDTO> {
        const validated = this.validatePayload(data);
        const now = new Date();

        const newMilestone: Omit<IMilestone, "_id"> = {
            year: validated.year,
            title: validated.title,
            description: validated.description,
            createdAt: now,
            updatedAt: now,
        };

        try {
            const created = await this.milestoneRepository.insertMilestone(newMilestone);
            return this.toDTO(created);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[MILESTONE_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async update(id: string, data: Record<string, unknown>): Promise<MilestoneDTO> {
        const objectId = this.parseObjectId(id);
        const validated = this.validatePayload(data);

        const updatePayload: Partial<IMilestone> = {
            year: validated.year,
            title: validated.title,
            description: validated.description,
            updatedAt: new Date(),
        };

        try {
            const updated = await this.milestoneRepository.updateMilestone(objectId, updatePayload);
            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(updated);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[MILESTONE_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async delete(id: string): Promise<void> {
        const objectId = this.parseObjectId(id);

        try {
            const deleted = await this.milestoneRepository.deleteMilestone(objectId);
            if (!deleted) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[MILESTONE_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }
}