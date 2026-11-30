import { createContext } from "react";
import { AppTheme, darkTheme, ThemeMode } from "@/app/constants/theme";

interface ThemeContextValue {
  theme: AppTheme;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  themeMode: "system",
  setThemeMode: async () => {},
});
