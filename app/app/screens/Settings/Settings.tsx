import { FC, useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { NavBar, Scroll, Select, Typography } from "@/app/components";
import {
  useAppNavigation,
  useLanguageContext,
  useThemeContext,
  useThemeMode,
  useTranslations,
} from "@/app/hooks";
import { LayoutProvider } from "@/app/providers";
import {
  SUPPORTED_THEMES,
  THEME_LABELS,
  ThemeMode,
} from "@/app/constants/theme";
import {
  LANGUAGE_LABELS,
  LanguageKeys,
  SUPPORTED_LANGUAGES,
} from "@/app/constants/translations";
import { SelectData } from "@/app/types";

export const Settings: FC = () => {
  const navigation = useAppNavigation();
  const translations = useTranslations();
  const { language, setLanguage } = useLanguageContext();
  const { themeMode, setThemeMode } = useThemeMode();

  const styles = useStyles();

  const languageOptions: SelectData[] = useMemo(
    () =>
      SUPPORTED_LANGUAGES.map((lang) => ({
        label: LANGUAGE_LABELS[lang],
        value: lang,
      })),
    [],
  );

  const themeOptions: SelectData[] = useMemo(
    () =>
      SUPPORTED_THEMES.map((mode) => ({
        label: translations[THEME_LABELS[mode]],
        value: mode,
      })),
    [translations],
  );

  return (
    <LayoutProvider
      navbar={
        <NavBar
          text={translations["settings"]}
          onBackPress={navigation.goBack}
        />
      }
    >
      <Scroll>
        <View style={styles.section}>
          <Typography
            text={translations["language"]}
            variant="header-small"
          />

          <Select
            selectData={languageOptions}
            value={language}
            onSelect={(val) => setLanguage(val as LanguageKeys)}
            placeholder={translations["language"]}
          />
        </View>

        <View style={styles.section}>
          <Typography
            text={translations["theme"]}
            variant="header-small"
          />

          <Select
            selectData={themeOptions}
            value={themeMode}
            onSelect={(val) => setThemeMode(val as ThemeMode)}
            placeholder={translations["theme"]}
          />
        </View>
      </Scroll>
    </LayoutProvider>
  );
};

const useStyles = () => {
  const theme = useThemeContext();

  return StyleSheet.create({
    section: {
      gap: theme.spacing(2),
    },
  });
};

export default Settings;
