import { AppError } from "../errors/AppError.js";
import type { ITranslatedText } from "../interfaces/ITranslatedText.js";

export function validateTranslatedText(value: unknown): ITranslatedText {
    if (!value || typeof value !== "object") {
        throw new AppError("VALIDATION_ERROR");
    }

    const raw = value as Record<string, unknown>;

    if (typeof raw.pt !== "string" || raw.pt.trim() === "") {
        throw new AppError("VALIDATION_ERROR");
    }

    if (raw.en !== undefined && typeof raw.en !== "string") {
        throw new AppError("VALIDATION_ERROR");
    }

    const trimmedEn = typeof raw.en === "string" ? raw.en.trim() : "";

    return {
        pt: raw.pt.trim(),
        ...(trimmedEn !== "" && { en: trimmedEn }),
    };
}