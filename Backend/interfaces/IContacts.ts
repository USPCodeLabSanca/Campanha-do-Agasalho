import { ObjectId } from "mongodb";

// Interface do documento da coleção Contacts
export interface IContact {
  _id?: ObjectId;
  email: string;
  whatsapp: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  linkedin: string;
  createdAt?: Date;
  updatedAt?: Date;
}