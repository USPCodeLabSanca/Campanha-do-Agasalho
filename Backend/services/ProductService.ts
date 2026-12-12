import { ObjectId } from "mongodb";
import { AppError } from "../errors/AppError.js";
import type {
    ICampaignProduct,
    ISizeMeasurement,
    ProductCategory,
} from "../interfaces/IProduct.js";
import type { ProductRepository } from "../repository/ProductRepository.js";
import { validateTranslatedText } from "../validators/TranslatedText.js";

export type ProductDTO = Omit<ICampaignProduct, "_id"> & { id: string };

const VALID_CATEGORIES: ReadonlySet<ProductCategory> = new Set([
    "clothes",
    "mugs",
    "accessories",
]);

export class ProductService {
    constructor(private readonly productRepository: ProductRepository) {}

    private toDTO(product: ICampaignProduct): ProductDTO {
        const { _id, ...rest } = product;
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

    private validateCategory(category: unknown): ProductCategory {
        if (typeof category !== "string" || !VALID_CATEGORIES.has(category as ProductCategory)) {
            throw new AppError("VALIDATION_ERROR");
        }
        return category as ProductCategory;
    }

    private validatePrice(price: unknown): number {
        if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
            throw new AppError("VALIDATION_ERROR");
        }
        return price;
    }

    private validateSizes(sizes: unknown): string[] {
        if (!Array.isArray(sizes)) {
            throw new AppError("VALIDATION_ERROR");
        }

        const validated: string[] = [];
        for (const item of sizes) {
            if (typeof item !== "string" || item.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            validated.push(item.trim());
        }

        return validated;
    }

    private validateSizeGuide(sizeGuide: unknown): ISizeMeasurement[] {
        if (!Array.isArray(sizeGuide)) {
            throw new AppError("VALIDATION_ERROR");
        }

        const validated: ISizeMeasurement[] = [];
        for (const item of sizeGuide) {
            if (!item || typeof item !== "object") {
                throw new AppError("VALIDATION_ERROR");
            }

            const entry = item as Record<string, unknown>;
            const size = entry.size;
            const width = entry.width;
            const length = entry.length;

            if (
                typeof size !== "string" ||
                size.trim() === "" ||
                typeof width !== "number" ||
                !Number.isFinite(width) ||
                width <= 0 ||
                typeof length !== "number" ||
                !Number.isFinite(length) ||
                length <= 0
            ) {
                throw new AppError("VALIDATION_ERROR");
            }

            validated.push({
                size: size.trim(),
                width,
                length,
            });
        }

        return validated;
    }

    async getAll(): Promise<ProductDTO[]> {
        try {
            const products = await this.productRepository.selectAllProduct();
            return products.map((p) => this.toDTO(p));
        } catch (error: unknown) {
            console.error("[PRODUCT_SERVICE]:", error);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async getById(id: string): Promise<ProductDTO> {
        this.validateId(id);

        try {
            const product = await this.productRepository.selectProductById(id);
            if (!product) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(product);
        } catch (error: unknown) {
            if (error instanceof AppError) throw error;
            console.error("[PRODUCT_SERVICE]:", error);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async create(productData: Record<string, unknown>): Promise<ProductDTO> {
        if (!productData || typeof productData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const { name, category, price, description, image, sizes, sizeGuide, isSoldOut } = productData;

        if (typeof name !== "string" || name.trim() === "") {
            throw new AppError("VALIDATION_ERROR");
        }

        const validatedCategory = this.validateCategory(category);
        const validatedPrice = this.validatePrice(price);
        const validatedDescription = validateTranslatedText(description);

        if (image !== undefined && typeof image !== "string") {
            throw new AppError("VALIDATION_ERROR");
        }

        if (isSoldOut !== undefined && typeof isSoldOut !== "boolean") {
            throw new AppError("VALIDATION_ERROR");
        }

        const trimmedImage = typeof image === "string" ? image.trim() : "";
        const validatedSizes = sizes !== undefined ? this.validateSizes(sizes) : undefined;
        const validatedSizeGuide = sizeGuide !== undefined ? this.validateSizeGuide(sizeGuide) : undefined;
        const now = new Date();

        const newProductData: Omit<ICampaignProduct, "_id"> = {
            name: name.trim(),
            category: validatedCategory,
            price: validatedPrice,
            description: validatedDescription,
            ...(trimmedImage !== "" && { image: trimmedImage }),
            ...(validatedSizes !== undefined && { sizes: validatedSizes }),
            ...(validatedSizeGuide !== undefined && { sizeGuide: validatedSizeGuide }),
            ...(isSoldOut !== undefined && { isSoldOut }),
            createdAt: now,
            updatedAt: now,
        };

        try {
            const inserted = await this.productRepository.insertProduct(newProductData);
            return this.toDTO(inserted);
        } catch (error: unknown) {
            console.error("[PRODUCT_SERVICE]:", error);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async update(id: string, productData: Record<string, unknown>): Promise<ProductDTO> {
        this.validateId(id);

        if (!productData || typeof productData !== "object") {
            throw new AppError("VALIDATION_ERROR");
        }

        const updatePayload: Partial<ICampaignProduct> = {};

        if (productData.name !== undefined) {
            if (typeof productData.name !== "string" || productData.name.trim() === "") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.name = productData.name.trim();
        }

        if (productData.category !== undefined) {
            updatePayload.category = this.validateCategory(productData.category);
        }

        if (productData.price !== undefined) {
            updatePayload.price = this.validatePrice(productData.price);
        }

        if (productData.description !== undefined) {
            updatePayload.description = validateTranslatedText(productData.description);
        }

        if (productData.image !== undefined) {
            if (typeof productData.image !== "string") {
                throw new AppError("VALIDATION_ERROR");
            }
            const trimmedImage = productData.image.trim();
            if (trimmedImage !== "") {
                updatePayload.image = trimmedImage;
            }
        }

        if (productData.sizes !== undefined) {
            updatePayload.sizes = this.validateSizes(productData.sizes);
        }

        if (productData.sizeGuide !== undefined) {
            updatePayload.sizeGuide = this.validateSizeGuide(productData.sizeGuide);
        }

        if (productData.isSoldOut !== undefined) {
            if (typeof productData.isSoldOut !== "boolean") {
                throw new AppError("VALIDATION_ERROR");
            }
            updatePayload.isSoldOut = productData.isSoldOut;
        }

        if (Object.keys(updatePayload).length === 0) {
            throw new AppError("VALIDATION_ERROR");
        }

        updatePayload.updatedAt = new Date();

        try {
            const updated = await this.productRepository.updateProduct(id, updatePayload);
            if (!updated) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
            return this.toDTO(updated);
        } catch (error: unknown) {
            if (error instanceof AppError) throw error;
            console.error("[PRODUCT_SERVICE]:", error);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }

    async delete(id: string): Promise<void> {
        this.validateId(id);

        try {
            const deleted = await this.productRepository.deleteProduct(id);
            if (!deleted) {
                throw new AppError("RESOURCE_NOT_FOUND");
            }
        } catch (error: unknown) {
            if (error instanceof AppError) throw error;
            console.error("[PRODUCT_SERVICE]:", error);
            throw new AppError("INTERNAL_SERVER_ERROR", { cause: error });
        }
    }
}