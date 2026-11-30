import { LanguageKeys } from "@/app/constants/translations";
import { createContext } from "react";

interface LanguageContextType {
  language: LanguageKeys;
  setLanguage: (lang: LanguageKeys) => Promise<void>;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export default LanguageContext;
