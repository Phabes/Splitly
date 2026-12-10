import {
  FC,
  PropsWithChildren,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LoadingWrapper } from "@/app/components";
import { AuthContext } from "@/app/contexts";
import { useTranslations } from "@/app/hooks";
import { refreshCall, verifyCall } from "@/app/services";
import {
  RefreshUserResponse,
  ResponseMessage,
  UserResult,
  VerifyUserResponse,
} from "@/app/types";

const STORAGE_KEY_USER: string = "userToken";
const STORAGE_KEY_REFRESH: string = "refreshToken";

type AuthProviderProps = PropsWithChildren;

export const AuthProvider: FC<AuthProviderProps> = ({ children }) => {
  const translations = useTranslations();

  const [userToken, setUserToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [userData, setUserData] = useState<UserResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = async () => {
    await AsyncStorage.multiRemove([STORAGE_KEY_USER, STORAGE_KEY_REFRESH]);
    setUserToken(null);
    setRefreshToken(null);
    setUserData(null);
  };

  const performTokenRefresh = async (currentRefreshToken: string) => {
    try {
      const response = await refreshCall(currentRefreshToken);

      if (!response.ok) {
        const data: ResponseMessage = await response.json();
        throw new Error(data.message);
      }

      const data: RefreshUserResponse = await response.json();

      await AsyncStorage.setItem(STORAGE_KEY_USER, data.userToken);
      await AsyncStorage.setItem(STORAGE_KEY_REFRESH, data.refreshToken);
      setUserToken(data.userToken);
      setRefreshToken(data.refreshToken);
      setUserData(data.user);

      return data.userToken;
    } catch (error) {
      // Error during token refresh
      console.error(error);
      await clearSession();
      return null;
    }
  };

  const performUserDataRefresh = useCallback((user: UserResult): void => {
    setUserData(user);
  }, []);

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        // await clearSession();
        const [userToken, refreshToken] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_USER),
          AsyncStorage.getItem(STORAGE_KEY_REFRESH),
        ]);

        if (userToken && refreshToken) {
          const response = await verifyCall(userToken);

          if (response.ok) {
            const data: VerifyUserResponse = await response.json();

            setUserToken(userToken);
            setRefreshToken(refreshToken);
            setUserData(data.user);
          } else if (response.status === 401) {
            await performTokenRefresh(refreshToken);
          } else {
            const data: ResponseMessage = await response.json();
            throw new Error(data.message);
          }
        }
      } catch (error) {
        // Error during auth bootstrap
        console.error(error);
        await clearSession();
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  const authContext = useMemo(
    () => ({
      userToken,
      refreshToken,
      userData,
      isLoading,
      signIn: async (token: string, refresh: string, user: UserResult) => {
        await AsyncStorage.setItem(STORAGE_KEY_USER, token);
        await AsyncStorage.setItem(STORAGE_KEY_REFRESH, refresh);
        setUserToken(token);
        setRefreshToken(refresh);
        setUserData(user);
      },
      signOut: async () => {
        await clearSession();
      },
      signUp: async (token: string, refresh: string, user: UserResult) => {
        await AsyncStorage.setItem(STORAGE_KEY_USER, token);
        await AsyncStorage.setItem(STORAGE_KEY_REFRESH, refresh);
        setUserToken(token);
        setRefreshToken(refresh);
        setUserData(user);
      },
      performTokenRefresh,
      performUserDataRefresh,
    }),
    [userToken, refreshToken, userData, isLoading, setUserData],
  );

  return (
    <LoadingWrapper
      isLoading={isLoading}
      text={translations["loading"]}
    >
      <AuthContext.Provider value={authContext}>
        {children}
      </AuthContext.Provider>
    </LoadingWrapper>
  );
};

export default AuthProvider;
