// usar react-leaflet (biblioteca open-source para visualização de mapas e pontos com informações e pop-up)

import { ObjectId } from "mongodb";

// Interface dos elementos da coleção CollectPoints
export interface ICollectPoint {
  _id?: ObjectId;
  name: string;
  address: string;
  hours: string;
  isActive: boolean;
  neighborhood?: string;
  lat?: number;
  lng?: number;
  createdAt?: Date;
  updatedAt?: Date;
}