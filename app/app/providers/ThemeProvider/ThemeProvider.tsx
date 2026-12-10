import {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useColorScheme, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  darkTheme,
  lightTheme,
  SUPPORTED_THEMES,
  ThemeMode,
} from "@/app/constants/theme";
import { ThemeContext } from "@/app/contexts";
import { LoadingWrapper } from "@/app/components";

const STORAGE_KEY: string = "appThemeMode";
const defaultThemeMode: ThemeMode = "system";

type ThemeProviderProps = PropsWithChildren;

export const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => {
  const insets = useSafeAreaInsets();
  const systemTheme = useColorScheme();

  const [themeMode, setThemeModeState] = useState<ThemeMode>(defaultThemeMode);
  const [isLoading, setIsLoading] = useState(true);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(STORAGE_KEY, mode);
  }, []);

  useEffect(() => {
    const bootstrapAsync = async () => {
      let storedMode: string | null = null;
      try {
        storedMode = await AsyncStorage.getItem(STORAGE_KEY);
      } catch (error) {
        console.error(error);
      } finally {
        const finalMode =
          storedMode &&
          (SUPPORTED_THEMES as readonly string[]).includes(storedMode)
            ? (storedMode as ThemeMode)
            : defaultThemeMode;
        setThemeModeState(finalMode);
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const activeMode =
    themeMode === "system"
      ? systemTheme === "light"
        ? "light"
        : "dark"
      : themeMode;

  const theme = useMemo(() => {
    return activeMode === "dark" ? darkTheme : lightTheme;
  }, [activeMode]);

  const contextValue = useMemo(
    () => ({
      theme,
      themeMode,
      setThemeMode,
    }),
    [theme, themeMode, setThemeMode],
  );

  return (
    <LoadingWrapper isLoading={isLoading}>
      <ThemeContext.Provider value={contextValue}>
        <View
          style={{
            flex: 1,
            backgroundColor: theme.colors["background-app"],
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
          }}
        >
          {children}
        </View>
      </ThemeContext.Provider>
    </LoadingWrapper>
  );
};

export default ThemeProvider;
