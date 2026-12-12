import { AppError } from "../errors/AppError.js";
import type { IContact } from "../interfaces/IContacts.js";
import type { ContactRepository } from "../repository/ContactRepository.js";

export type ContactDTO = Omit<IContact, "_id"> & { id: string };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DIGITS_ONLY_REGEX = /^\d+$/;

export class ContactService {
    constructor(private readonly contactRepository: ContactRepository) {}

    private toDTO(record: IContact): ContactDTO {
        const { _id, ...rest } = record;
        return {
            ...rest,
            id: _id ? _id.toString() : "",
        };
    }

    private emptyContactDTO(): ContactDTO {
        return {
            id: "",
            email: "",
            whatsapp: "",
            instagram: "",
            tiktok: "",
            facebook: "",
            linkedin: "",
        };
    }

    private validateOptionalStringField(value: unknown): string {
        if (value === undefined) {
            return "";
        }
        if (typeof value !== "string") {
            throw new AppError("VALIDATION_ERROR");
        }
        return value.trim();
    }

    async get(): Promise<ContactDTO> {
        try {
            const existing = await this.contactRepository.selectContact();
            if (!existing) {
                return this.emptyContactDTO();
            }
            return this.toDTO(existing);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[CONTACT_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }

    async upsert(data: Record<string, unknown>): Promise<ContactDTO> {
        if (!data || typeof data !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const email = this.validateOptionalStringField(data.email);
        const whatsapp = this.validateOptionalStringField(data.whatsapp);
        const instagram = this.validateOptionalStringField(data.instagram);
        const tiktok = this.validateOptionalStringField(data.tiktok);
        const facebook = this.validateOptionalStringField(data.facebook);
        const linkedin = this.validateOptionalStringField(data.linkedin);

        if (email !== "" && !EMAIL_REGEX.test(email)) {
            throw new AppError("VALIDATION_ERROR");
        }

        if (whatsapp !== "" && !DIGITS_ONLY_REGEX.test(whatsapp)) {
            throw new AppError("VALIDATION_ERROR");
        }

        const now = new Date();

        try {
            const existing = await this.contactRepository.selectContact();

            if (!existing) {
                const newContact: Omit<IContact, "_id"> = {
                    email,
                    whatsapp,
                    instagram,
                    tiktok,
                    facebook,
                    linkedin,
                    createdAt: now,
                    updatedAt: now,
                };
                const inserted = await this.contactRepository.insertContact(newContact);
                return this.toDTO(inserted);
            }

            const updatePayload: Partial<IContact> = {
                email,
                whatsapp,
                instagram,
                tiktok,
                facebook,
                linkedin,
                updatedAt: now,
            };

            const updated = await this.contactRepository.updateContact(
                existing._id!.toString(),
                updatePayload
            );

            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }

            return this.toDTO(updated);
        } catch (err: unknown) {
            if (err instanceof AppError) throw err;
            console.error("[CONTACT_SERVICE]:", err);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: err });
        }
    }
}