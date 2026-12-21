import { GroupBillSummary } from "@/app/types";

export interface BillDaySection {
  key: string;
  title: string;
  bills: GroupBillSummary[];
}

export type FormatBillDayTitle = (
  date: Date,
  now?: Date,
  locale?: string,
) => string;

export interface GroupBillsByDayOptions {
  formatTitle: FormatBillDayTitle;
  now?: Date;
  locale?: string;
}

export const startOfLocalDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const toTimestamp = (bill: GroupBillSummary): number => {
  const ts = bill.createdAt ? new Date(bill.createdAt).getTime() : NaN;
  return Number.isNaN(ts) ? 0 : ts;
};

export const groupBillsByDay = (
  bills: GroupBillSummary[],
  { formatTitle, now = new Date(), locale }: GroupBillsByDayOptions,
): BillDaySection[] => {
  const sortedBills = [...bills].sort((a, b) => {
    const diff = toTimestamp(b) - toTimestamp(a); // newest -> oldest
    if (diff !== 0) return diff;
    return String(b._id ?? "").localeCompare(String(a._id ?? ""));
  });

  const sections: BillDaySection[] = [];
  const sectionMap = new Map<string, BillDaySection>();

  for (const bill of sortedBills) {
    const parsedDate = bill.createdAt ? new Date(bill.createdAt) : now;
    const validDate = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;
    const dayStart = startOfLocalDay(validDate);

    const key = `${dayStart.getFullYear()}-${String(dayStart.getMonth() + 1).padStart(2, "0")}-${String(dayStart.getDate()).padStart(2, "0")}`;

    let section = sectionMap.get(key);
    if (!section) {
      section = {
        key,
        title: formatTitle(validDate, now, locale),
        bills: [],
      };
      sectionMap.set(key, section);
      sections.push(section);
    }

    section.bills.push(bill);
  }

  return sections;
};
