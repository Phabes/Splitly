import {
  LanguageKeys,
  SUPPORTED_LANGUAGES,
} from "@/app/constants/translations";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FC, PropsWithChildren, useEffect, useMemo, useState } from "react";
import { LanguageContext } from "@/app/contexts";
import { LoadingWrapper } from "@/app/components";

const STORAGE_KEY: string = "appLanguage";
const defaultLanguage: LanguageKeys = "en";

type LanguageProviderProps = PropsWithChildren;

export const LanguageProvider: FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageKeys>(defaultLanguage);
  const [isLoading, setIsLoading] = useState(true);

  const setLanguage = async (lang: LanguageKeys) => {
    setLanguageState(lang);
    await AsyncStorage.setItem(STORAGE_KEY, lang);
  };

  useEffect(() => {
    const bootstrapAsync = async () => {
      let storageLanguage: string | null = null;
      try {
        storageLanguage = await AsyncStorage.getItem(STORAGE_KEY);
      } catch (error) {
        // Error during language restore from storage
        console.error(error);
      } finally {
        const finalLanguage =
          storageLanguage &&
          (SUPPORTED_LANGUAGES as readonly string[]).includes(storageLanguage)
            ? (storageLanguage as LanguageKeys)
            : defaultLanguage;
        setLanguageState(finalLanguage);
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
    }),
    [language, isLoading],
  );

  return (
    <LoadingWrapper isLoading={isLoading}>
      <LanguageContext.Provider value={contextValue}>
        {children}
      </LanguageContext.Provider>
    </LoadingWrapper>
  );
};

export default LanguageProvider;
