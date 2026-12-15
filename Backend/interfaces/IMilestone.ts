import { ObjectId } from "mongodb";
import type { ITranslatedText } from "./ITranslatedText.js";

// Interface do documento da coleção Milestone (Linha do tempo)
export interface IMilestone {
  _id?: ObjectId;
  year: number;
  title: ITranslatedText;
  description: ITranslatedText;
  createdAt?: Date;
  updatedAt?: Date;
}