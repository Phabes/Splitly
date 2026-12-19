import mongoose, { HydratedDocument } from "mongoose";
import type { AuditFields } from "./common.ts";
import { BillMemberStatus, BillStatus } from "@/models/bill.ts";

export interface IBillInvolvedMember {
  member: mongoose.Types.ObjectId;
  status: BillMemberStatus;
}

export interface IBillInstance {
  isSharedByAll: boolean;
  members: mongoose.Types.ObjectId[];
}

export interface IBillPosition {
  name: string;
  unitPrice: number;
  quantity: number;
  isSharedByAll: boolean;
  instances: IBillInstance[];
}

export interface IBill extends AuditFields {
  groupID: mongoose.Types.ObjectId;
  name: string;
  totalAmount: number;
  currency: string;
  status: BillStatus;
  payerID: mongoose.Types.ObjectId;
  involvedMembers: IBillInvolvedMember[];
  positions: IBillPosition[];
}

export type BillDocument = HydratedDocument<IBill>;

export interface IncomingPosition {
  name: string;
  unitPrice: number;
  quantity: number;
  isSharedByAll: boolean;
}

export interface BillsPaginationBody {
  limit?: number;
  billIDs?: string[];
}

export interface CreateBillBody {
  groupID?: string;
  name?: string;
  totalAmount?: number;
  currency?: string;
  payerID?: string;
  involvedMembers?: string[];
  positions?: IncomingPosition[];
}
