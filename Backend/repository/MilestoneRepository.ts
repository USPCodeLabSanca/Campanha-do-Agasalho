import type { Collection, ObjectId } from "mongodb";
import type { IMilestone } from "../interfaces/IMilestone.js";

export class MilestoneRepository {
    constructor(private readonly milestoneCollection: Collection<IMilestone>) {}

    async selectAll(): Promise<IMilestone[]> {
        return await this.milestoneCollection.find({}).sort({ year: 1 }).toArray();
    }

    async insertMilestone(milestoneData: Omit<IMilestone, "_id">): Promise<IMilestone> {
        const result = await this.milestoneCollection.insertOne(milestoneData as IMilestone);
        return {
            _id: result.insertedId,
            ...milestoneData,
        };
    }

    async updateMilestone(
        id: ObjectId,
        milestoneData: Partial<IMilestone>
    ): Promise<IMilestone | null> {
        const result = await this.milestoneCollection.updateOne(
            { _id: id },
            { $set: milestoneData }
        );

        if (result.matchedCount === 0) {
            return null;
        }

        return await this.milestoneCollection.findOne({ _id: id });
    }

    async deleteMilestone(id: ObjectId): Promise<boolean> {
        const result = await this.milestoneCollection.deleteOne({ _id: id });
        return result.deletedCount > 0;
    }
}