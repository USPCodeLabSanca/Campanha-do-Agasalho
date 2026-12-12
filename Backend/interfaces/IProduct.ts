import { ObjectId } from "mongodb";
import type { ITranslatedText } from "./ITranslatedText.js";

export type ProductCategory = "clothes" | "mugs" | "accessories";

export interface ISizeMeasurement {
  size: string;
  width: number;
  length: number;
}

// Interface dos elementos da coleção Products
export interface ICampaignProduct {
  _id?: ObjectId;
  name: string;
  category: ProductCategory;
  price: number;
  description: ITranslatedText;
  image?: string;
  sizes?: string[];
  sizeGuide?: ISizeMeasurement[];
  isSoldOut?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}