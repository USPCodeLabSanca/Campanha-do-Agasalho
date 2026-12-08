import { ObjectId } from "mongodb";
import { AppError } from "../errors/AppError.js";
import type { DestinationType, IDestination, IYear } from "../interfaces/IYear.js";
import type { YearRepository } from "../repository/YearRepository.js";

export type YearDTO = Omit<IYear, "_id"> & { id: string };

const VALID_DESTINATION_TYPES: ReadonlySet<DestinationType> = new Set([
    "shelters",
    "elderly",
    "childcare",
    "socialProjects",
    "families",
]);

export class YearService {
    constructor(private readonly yearRepository: YearRepository) {}

    private toDTO(record: IYear): YearDTO {
        const { _id, ...rest } = record;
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

    private validateYearNumber(year: unknown): number {
        if (typeof year !== "number" || !Number.isInteger(year) || year < 2000) {
            throw new AppError("VALIDATION_ERROR");
        }
        return year;
    }

    private validateNonNegativeInt(value: unknown): number {
        if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
            throw new AppError("VALIDATION_ERROR");
        }
        return value;
    }

    private validateDestinations(raw: unknown): IDestination[] {
        if (!Array.isArray(raw)) {
            throw new AppError("VALIDATION_ERROR");
        }

        const seenTypes = new Set<DestinationType>();
        let totalPercentage = 0;
        const validated: IDestination[] = [];

        for (const item of raw) {
            if (!item || typeof item !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const entry = item as Record<string, unknown>;
            const type = entry.type as DestinationType;
            const percentage = entry.percentage;

            if (typeof type !== "string" || !VALID_DESTINATION_TYPES.has(type)) {
                throw new AppError("VALIDATION_ERROR");
            }

            if (seenTypes.has(type)) {
                throw new AppError("VALIDATION_ERROR");
            }
            seenTypes.add(type);

            if (typeof percentage !== "number" || !Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
                throw new AppError("VALIDATION_ERROR");
            }

            totalPercentage += percentage;
            validated.push({ type, percentage });
        }

        if (Math.abs(totalPercentage - 100) > 1e-6) {
            throw new AppError("VALIDATION_ERROR");
        }

        return validated;
    }

    async getAll(): Promise<YearDTO[]> {
        try {
            const years = await this.yearRepository.selectAllYears();
            return years.map((y) => this.toDTO(y));
        } catch (err: unknown) {
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async getById(id: string): Promise<YearDTO> {
        this.validateId(id);

        try {
            const record = await this.yearRepository.selectYearById(id);
            if (!record) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(record);
        } catch (err: unknown) {
            if (err instanceof AppError) {
                throw err;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async getByYear(yearStr: string): Promise<YearDTO> {
        if (!/^\d+$/.test(yearStr)) {
            throw new AppError("VALIDATION_ERROR");
        }

        const yearNum = Number(yearStr);
        this.validateYearNumber(yearNum);

        try {
            const record = await this.yearRepository.selectYearByNumber(yearNum);
            if (!record) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(record);
        } catch (err: unknown) {
            if (err instanceof AppError) {
                throw err;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async create(yearData: Record<string, unknown>): Promise<YearDTO> {
        if (!yearData || typeof yearData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const year = this.validateYearNumber(yearData.year);
        const totalCollected = this.validateNonNegativeInt(yearData.totalCollected);
        const totalCollectionPoints = this.validateNonNegativeInt(yearData.totalCollectionPoints);
        const totalBeneficiaryEntities = this.validateNonNegativeInt(yearData.totalBeneficiaryEntities);
        const volunteers = this.validateNonNegativeInt(yearData.volunteers);

        if (yearData.isOngoing !== undefined && typeof yearData.isOngoing !== "boolean") {
            throw new AppError("VALIDATION_ERROR");
        }

        let validatedDestinations: IDestination[] | undefined;
        if (yearData.destinations !== undefined) {
            validatedDestinations = this.validateDestinations(yearData.destinations);
        }

        if (yearData.totalRaisedMoney !== undefined) {
            if (
                typeof yearData.totalRaisedMoney !== "number" ||
                !Number.isFinite(yearData.totalRaisedMoney) ||
                yearData.totalRaisedMoney < 0
            ) {
                throw new AppError("VALIDATION_ERROR");
            }
        }

        const existingYear = await this.yearRepository.selectYearByNumber(year);
        if (existingYear) {
            throw new AppError("RESOURCE_ALREADY_EXISTS");
        }

        const now = new Date();
        const newYearData: Omit<IYear, "_id"> = {
            year,
            totalCollected,
            totalCollectionPoints,
            totalBeneficiaryEntities,
            volunteers,
            ...(yearData.isOngoing !== undefined && { isOngoing: yearData.isOngoing }),
            ...(validatedDestinations !== undefined && { destinations: validatedDestinations }),
            ...(yearData.totalRaisedMoney !== undefined && {
                totalRaisedMoney: yearData.totalRaisedMoney as number,
            }),
            createdAt: now,
            updatedAt: now,
        };

        try {
            if (newYearData.isOngoing === true) {
                await this.yearRepository.clearOngoingFlag();
            }

            const inserted = await this.yearRepository.insertYear(newYearData);
            return this.toDTO(inserted);
        } catch (err: unknown) {
            if (err instanceof AppError) {
                throw err;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async update(id: string, yearData: Record<string, unknown>): Promise<YearDTO> {
        this.validateId(id);

        if (!yearData || typeof yearData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const updatePayload: Partial<IYear> = {};

        if (yearData.year !== undefined) {
            const validYear = this.validateYearNumber(yearData.year);
            const existingWithYear = await this.yearRepository.selectYearByNumber(validYear);
            if (existingWithYear && existingWithYear._id && existingWithYear._id.toString() !== id) {
                throw new AppError("RESOURCE_ALREADY_EXISTS");
            }
            updatePayload.year = validYear;
        }

        if (yearData.totalCollected !== undefined) {
            updatePayload.totalCollected = this.validateNonNegativeInt(yearData.totalCollected);
        }

        if (yearData.totalCollectionPoints !== undefined) {
            updatePayload.totalCollectionPoints = this.validateNonNegativeInt(yearData.totalCollectionPoints);
        }

        if (yearData.totalBeneficiaryEntities !== undefined) {
            updatePayload.totalBeneficiaryEntities = this.validateNonNegativeInt(yearData.totalBeneficiaryEntities);
        }

        if (yearData.volunteers !== undefined) {
            updatePayload.volunteers = this.validateNonNegativeInt(yearData.volunteers);
        }

        if (yearData.isOngoing !== undefined) {
            if (typeof yearData.isOngoing !== "boolean") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.isOngoing = yearData.isOngoing;
        }

        if (yearData.destinations !== undefined) {
            updatePayload.destinations = this.validateDestinations(yearData.destinations);
        }

        if (yearData.totalRaisedMoney !== undefined) {
            if (
                typeof yearData.totalRaisedMoney !== "number" ||
                !Number.isFinite(yearData.totalRaisedMoney) ||
                yearData.totalRaisedMoney < 0
            ) {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.totalRaisedMoney = yearData.totalRaisedMoney;
        }

        updatePayload.updatedAt = new Date();

        try {
            if (updatePayload.isOngoing === true) {
                await this.yearRepository.clearOngoingFlag(id);
            }

            const updated = await this.yearRepository.updateYear(id, updatePayload);
            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(updated);
        } catch (err: unknown) {
            if (err instanceof AppError) {
                throw err;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async delete(id: string): Promise<void> {
        this.validateId(id);

        try {
            const deleted = await this.yearRepository.deleteYear(id);
            if (!deleted) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
        } catch (err: unknown) {
            if (err instanceof AppError) {
                throw err;
            }
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }
}