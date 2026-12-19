import { Response } from "express";
import Bill from "@/models/bill.ts";
import {
  AuthRequest,
  BillDocument,
  BillsPaginationBody,
  CreateBillBody,
  GroupDocument,
  GroupRequest,
  IBillInstance,
  IBillInvolvedMember,
} from "@/types/index.ts";
import mongoose from "mongoose";

export const createBill = async (
  req: AuthRequest,
  res: Response,
): Promise<Response> => {
  try {
    const {
      groupID,
      name,
      totalAmount,
      currency,
      payerID,
      involvedMembers,
      positions,
    }: CreateBillBody = req.body;

    if (
      !groupID ||
      !name ||
      totalAmount === undefined ||
      !currency ||
      !payerID ||
      !involvedMembers ||
      !positions
    ) {
      return res.status(400).json({
        code: "post/createBill/missingFields",
        message: "Please provide all required bill fields.",
      });
    }

    const formattedInvolvedMembers: IBillInvolvedMember[] = involvedMembers.map(
      (memberID) => ({
        member: new mongoose.Types.ObjectId(memberID),
        status: "picking",
      }),
    );

    const processedPositions = positions.map((pos) => {
      const quantity = Number(pos.quantity) || 1;
      const isSharedByAll = Boolean(pos.isSharedByAll);
      const instances: IBillInstance[] = [];

      if (!isSharedByAll) {
        for (let i = 0; i < quantity; i++) {
          instances.push({
            isSharedByAll: false,
            members: [],
          });
        }
      }

      return {
        name: pos.name ?? "",
        unitPrice: Number(pos.unitPrice),
        quantity,
        isSharedByAll,
        ...(instances.length > 0 && { instances }),
      };
    });

    const newBill: BillDocument = new Bill({
      groupID: new mongoose.Types.ObjectId(groupID),
      name,
      totalAmount: Number(totalAmount),
      currency,
      status: "picking",
      payerID: new mongoose.Types.ObjectId(payerID),
      involvedMembers: formattedInvolvedMembers,
      positions: processedPositions,
    });

    await newBill.save();

    return res.status(201).json({
      code: "post/createBill/success",
      message: "Bill created successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      code: "post/createBill/error",
      message: "Server error during bill creation.",
    });
  }
};

export const getGroupBills = async (
  req: GroupRequest,
  res: Response,
): Promise<Response> => {
  try {
    const group: GroupDocument = req.group!;
    const { limit = 10, billIDs = [] }: BillsPaginationBody = req.body;

    const billFilter: mongoose.FilterQuery<unknown> = {
      group: group._id,
      ...(billIDs.length > 0 && { _id: { $nin: billIDs } }),
    };

    const [bills, totalRemaining] = await Promise.all([
      Bill.find(billFilter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit)
        .lean(),
      Bill.countDocuments(billFilter),
    ]);

    return res.status(200).json({
      code: "get/getGroupBills/success",
      message: "Group bills fetched successfully.",
      bills,
      pagination: {
        hasMore: totalRemaining > bills.length,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      code: "get/getGroupBills/error",
      message: "Server error during fetching group bills.",
    });
  }
};
