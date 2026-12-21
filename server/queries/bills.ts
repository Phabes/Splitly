import mongoose from "mongoose";
import Bill from "@/models/bill.ts";
import { IBill } from "@/types/bills.ts";

export interface GroupBillsPageParams {
  groupID: mongoose.Types.ObjectId | string;
  limit?: number;
  billIDs?: string[];
}

export interface GroupBillsPageResult {
  bills: mongoose.FlattenMaps<IBill>[];
  hasMore: boolean;
}

export const fetchGroupBillsPage = async ({
  groupID,
  limit = 10,
  billIDs = [],
}: GroupBillsPageParams): Promise<GroupBillsPageResult> => {
  const billFilter: mongoose.FilterQuery<unknown> = {
    groupID,
    ...(billIDs.length > 0 && { _id: { $nin: billIDs } }),
  };

  const [bills, totalRemaining] = await Promise.all([
    Bill.find(billFilter).sort({ createdAt: -1, _id: -1 }).limit(limit).lean(),
    Bill.countDocuments(billFilter),
  ]);

  return {
    bills,
    hasMore: totalRemaining > bills.length,
  };
};
