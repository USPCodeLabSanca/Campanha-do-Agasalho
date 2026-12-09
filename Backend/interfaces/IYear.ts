import { ObjectId } from "mongodb";

export type DestinationType =
  | "shelters"
  | "elderly"
  | "childcare"
  | "socialProjects"
  | "families";

export interface IDestination {
  type: DestinationType;
  percentage: number;
}

// Interface dos elementos da coleção Year
export interface IYear {
  _id?: ObjectId;
  year: number;
  totalCollected: number;
  totalCollectionPoints: number;
  totalBeneficiaryEntities: number;
  volunteers: number;
  isOngoing?: boolean;
  destinations?: IDestination[];
  totalRaisedMoney?: number;
  createdAt?: Date;
  updatedAt?: Date;
}