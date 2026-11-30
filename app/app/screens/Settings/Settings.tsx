import { FC } from "react";
import { StyleSheet, View } from "react-native";
import { Icon, ListItem, NavBar, Scroll, Typography } from "@/app/components";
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
  SUPPORTED_LANGUAGES,
} from "@/app/constants/translations";

export const Settings: FC = () => {
  const navigation = useAppNavigation();
  const translations = useTranslations();
  const { language, setLanguage } = useLanguageContext();
  const { themeMode, setThemeMode } = useThemeMode();

  const styles = useStyles();

  const getThemeLabel = (mode: ThemeMode) => {
    const labelKey = THEME_LABELS[mode];

    return translations[labelKey];
  };

  return (
    <LayoutProvider
      navbar={
        <NavBar
          text={translations["settings"]}
          onBackPress={navigation.goBack}
        />
      }
    >
      <View style={styles.container}>
        <Scroll>
          <View style={styles.section}>
            <Typography
              text={translations["language"]}
              variant="header-small"
            />

            <View style={styles.optionsList}>
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = language === lang;

                return (
                  <ListItem
                    key={lang}
                    onPress={() => setLanguage(lang)}
                  >
                    <View style={styles.optionText}>
                      <Typography
                        text={LANGUAGE_LABELS[lang]}
                        variant="body-small"
                      />
                    </View>
                    {isSelected && (
                      <Icon
                        icon="Check"
                        color="text-success"
                      />
                    )}
                  </ListItem>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Typography
              text={translations["theme"]}
              variant="header-small"
            />

            <View style={styles.optionsList}>
              {SUPPORTED_THEMES.map((mode) => {
                const isSelected = themeMode === mode;

                return (
                  <ListItem
                    key={mode}
                    onPress={() => setThemeMode(mode)}
                  >
                    <View style={styles.optionText}>
                      <Typography
                        text={getThemeLabel(mode)}
                        variant="body-small"
                      />
                    </View>
                    {isSelected && (
                      <Icon
                        icon="Check"
                        color="text-success"
                      />
                    )}
                  </ListItem>
                );
              })}
            </View>
          </View>
        </Scroll>
      </View>
    </LayoutProvider>
  );
};

const useStyles = () => {
  const theme = useThemeContext();

  return StyleSheet.create({
    container: {
      flex: 1,
      gap: theme.spacing(3),
    },
    section: {
      gap: theme.spacing(2),
    },
    optionsList: {
      gap: theme.spacing(2),
    },
    optionText: {
      flex: 1,
    },
  });
};

export default Settings;
