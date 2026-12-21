import { useCallback } from "react";
import { useTranslations } from "@/app/hooks/useTranslations";
import { FormatBillDayTitle, startOfLocalDay } from "../utils/groupBillsByDay";

export const useFormatSectionTitle = (): FormatBillDayTitle => {
  const translations = useTranslations();

  return useCallback(
    (date: Date, now: Date = new Date(), locale?: string): string => {
      const targetDay = startOfLocalDay(date);
      const today = startOfLocalDay(now);

      const diffDays = Math.round(
        (today.getTime() - targetDay.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (diffDays === 0) return translations["today"];
      if (diffDays === 1) return translations["yesterday"];

      const isSameYear = targetDay.getFullYear() === today.getFullYear();

      return targetDay.toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        ...(isSameYear ? {} : { year: "numeric" }),
      });
    },
    [translations],
  );
};
