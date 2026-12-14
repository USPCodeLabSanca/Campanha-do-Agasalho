import { ObjectId } from "mongodb";

export interface TranslatedText {
  pt: string;
  en: string;
}

// Interface do documento da coleção Milestone (Linha do tempo)
export interface IMilestone {
  _id?: ObjectId;
  year: number;
  title: TranslatedText;
  description: TranslatedText;
  createdAt?: Date;
  updatedAt?: Date;
}