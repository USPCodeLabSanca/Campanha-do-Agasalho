import { Collection, ObjectId } from "mongodb";
import type { IYear } from "../interfaces/IYear.js";

// Classe de manipulação da coleção Year
export class YearRepository {
    // Possui como atributo privado a coleção Year
    constructor(private readonly yearCollection: Collection<IYear>) {}

    // Retorna todos os anos cadastrados no histórico
    async selectAllYears(): Promise<IYear[]> {
        return await this.yearCollection.find({}).toArray();
    }

    // Busca um registro pelo ID do documento
    async selectYearById(id: string): Promise<IYear | null> {
        return await this.yearCollection.findOne({ _id: new ObjectId(id) });
    }

    // Busca um registro pelo número do ano
    async selectYearByNumber(year: number): Promise<IYear | null> {
        return await this.yearCollection.findOne({ year });
    }

    // Garante que apenas um ano fique marcado como em andamento (isOngoing: true)
    async clearOngoingFlag(excludeId?: string): Promise<void> {
        const filter = excludeId
            ? { _id: { $ne: new ObjectId(excludeId) }, isOngoing: true }
            : { isOngoing: true };

        await this.yearCollection.updateMany(filter, { $set: { isOngoing: false } });
    }

    // Cadastra um novo registro de ano no banco
    async insertYear(yearData: Omit<IYear, "_id">): Promise<IYear> {
        const result = await this.yearCollection.insertOne(yearData as IYear);
        return {
            _id: result.insertedId,
            ...yearData,
        };
    }

    // Atualiza as métricas de um ano pelo ID do documento
    async updateYear(id: string, yearData: Partial<IYear>): Promise<IYear | null> {
        const objectId = new ObjectId(id);
        const result = await this.yearCollection.updateOne(
            { _id: objectId },
            { $set: yearData }
        );

        if (result.matchedCount === 0) {
            return null;
        }

        return await this.yearCollection.findOne({ _id: objectId });
    }

    // Remove um ano do histórico pelo ID do documento
    async deleteYear(id: string): Promise<boolean> {
        const result = await this.yearCollection.deleteOne({ _id: new ObjectId(id) });
        return result.deletedCount > 0;
    }
}