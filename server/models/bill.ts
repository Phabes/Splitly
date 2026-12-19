import mongoose from "mongoose";
import {
  IBill,
  IBillInstance,
  IBillInvolvedMember,
  IBillPosition,
} from "@/types/index.ts";
import { auditPlugin } from "@/plugins/auditPlugin.ts";

export const BILL_STATUSES = [
  "picking",
  "orphaned",
  "collecting",
  "closed",
] as const;
export type BillStatus = (typeof BILL_STATUSES)[number];

export const BILL_MEMBER_STATUSES = [
  "excluded",
  "picking",
  "picked",
  "unpaid",
  "paid",
  "confirmed",
] as const;
export type BillMemberStatus = (typeof BILL_MEMBER_STATUSES)[number];

const InstanceSchema = new mongoose.Schema<IBillInstance>({
  isSharedByAll: {
    type: Boolean,
    default: false,
  },
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
});

const PositionSchema = new mongoose.Schema<IBillPosition>({
  name: {
    type: String,
    required: true,
  },
  unitPrice: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  isSharedByAll: {
    type: Boolean,
    default: true,
  },
  instances: [InstanceSchema],
});

const InvolvedMemberSchema = new mongoose.Schema<IBillInvolvedMember>(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: BILL_MEMBER_STATUSES,
      default: "picking",
      required: true,
    },
  },
  { _id: false },
);

const BillSchema = new mongoose.Schema<IBill>({
  groupID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Group",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  totalAmount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: BILL_STATUSES,
    default: "picking",
    required: true,
  },
  payerID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  involvedMembers: {
    type: [InvolvedMemberSchema],
    default: [],
  },
  positions: [PositionSchema],
});

BillSchema.plugin(auditPlugin);

const Bill = mongoose.model<IBill>("Bill", BillSchema, "Bills");

export default Bill;
