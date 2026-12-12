import { ObjectId, type Collection } from "mongodb";
import type { IContact } from "../interfaces/IContacts.js";

export class ContactRepository {
    constructor(private readonly contactCollection: Collection<IContact>) {}

    async selectContact(): Promise<IContact | null> {
        return await this.contactCollection.findOne({});
    }

    async insertContact(contactData: Omit<IContact, "_id">): Promise<IContact> {
        const result = await this.contactCollection.insertOne(contactData as IContact);
        return {
            _id: result.insertedId,
            ...contactData,
        };
    }

    async updateContact(id: string, contactData: Partial<IContact>): Promise<IContact | null> {
        const objectId = new ObjectId(id);
        const result = await this.contactCollection.updateOne(
            { _id: objectId },
            { $set: contactData }
        );

        if (result.matchedCount === 0) {
            return null;
        }

        return await this.contactCollection.findOne({ _id: objectId });
    }
}