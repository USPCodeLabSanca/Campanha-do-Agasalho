import { ObjectId, type Collection } from "mongodb";
import type { ICollectPoint } from "../interfaces/ICollect.js";

export class CollectRepository {
    constructor(private readonly collectCollection: Collection<ICollectPoint>) {}

    async selectAllCollect(): Promise<ICollectPoint[]> {
        return await this.collectCollection.find({}).toArray();
    }

    async selectCollectById(id: string): Promise<ICollectPoint | null> {
        return await this.collectCollection.findOne({ _id: new ObjectId(id) });
    }

    async insertCollect(collectData: Omit<ICollectPoint, "_id">): Promise<ICollectPoint> {
        const res = await this.collectCollection.insertOne(collectData as ICollectPoint);
        return {
            _id: res.insertedId,
            ...collectData,
        };
    }

    async deleteCollect(id: string): Promise<boolean> {
        const res = await this.collectCollection.deleteOne({ _id: new ObjectId(id) });
        return res.deletedCount > 0;
    }

    async updateCollect(id: string, collectData: Partial<ICollectPoint>): Promise<ICollectPoint | null> {
        const objectId = new ObjectId(id);
        const res = await this.collectCollection.updateOne(
            { _id: objectId },
            { $set: collectData }
        );

        if (res.matchedCount === 0) {
            return null;
        }

        return await this.collectCollection.findOne({ _id: objectId });
    }
}