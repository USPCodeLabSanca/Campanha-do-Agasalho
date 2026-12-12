import { ObjectId, type Collection } from "mongodb";
import type { ICampaignProduct } from "../interfaces/IProduct.js";

export class ProductRepository {
    constructor(private readonly productCollection: Collection<ICampaignProduct>) {}

    async selectAllProduct(): Promise<ICampaignProduct[]> {
        return await this.productCollection.find({}).toArray();
    }

    async selectProductById(id: string): Promise<ICampaignProduct | null> {
        return await this.productCollection.findOne({ _id: new ObjectId(id) });
    }

    async insertProduct(productData: Omit<ICampaignProduct, "_id">): Promise<ICampaignProduct> {
        const res = await this.productCollection.insertOne(productData as ICampaignProduct);
        return {
            _id: res.insertedId,
            ...productData,
        };
    }

    async deleteProduct(id: string): Promise<boolean> {
        const res = await this.productCollection.deleteOne({ _id: new ObjectId(id) });
        return res.deletedCount > 0;
    }

    async updateProduct(id: string, productData: Partial<ICampaignProduct>): Promise<ICampaignProduct | null> {
        const objectId = new ObjectId(id);
        const res = await this.productCollection.updateOne(
            { _id: objectId },
            { $set: productData }
        );

        if (res.matchedCount === 0) {
            return null;
        }

        return await this.productCollection.findOne({ _id: objectId });
    }
}