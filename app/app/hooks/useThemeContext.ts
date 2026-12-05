import { useContext } from "react";
import { ThemeContext } from "@/app/contexts";

export const useThemeContext = () => {
  return useContext(ThemeContext).theme;
};

export const useThemeMode = () => {
  const { themeMode, setThemeMode } = useContext(ThemeContext);
  return { themeMode, setThemeMode };
};

export default { useThemeContext, useThemeMode };
