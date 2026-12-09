import { ObjectId } from "mongodb";
import type { ITranslatedText } from "./ITranslatedText.js";

// Interface dos elementos da coleção Entity
export interface IEntity {
  _id?: ObjectId;
  name: string;
  neighborhood?: string;
  targetAudience: ITranslatedText;
  contribution: ITranslatedText;
  image?: string;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}