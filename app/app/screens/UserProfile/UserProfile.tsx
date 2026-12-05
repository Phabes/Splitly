import { FC, useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { RouteProp, useRoute } from "@react-navigation/native";
import {
  Icon,
  LoadingWrapper,
  NavBar,
  Scroll,
  Typography,
} from "@/app/components";
import {
  useAppNavigation,
  useAuthContext,
  useAuthenticatedApi,
  useThemeContext,
  useTranslations,
} from "@/app/hooks";
import { LayoutProvider } from "@/app/providers";
import { AppStackParamList } from "@/app/navigation/AppNavigation/AppNavigationProps";
import { getUserProfileCall } from "@/app/services";
import { UserProfileResponse, UserResult } from "@/app/types";

type UserProfileRouteProp = RouteProp<AppStackParamList, "UserProfile">;

export const UserProfile: FC = () => {
  const navigation = useAppNavigation();
  const route = useRoute<UserProfileRouteProp>();
  const { userData } = useAuthContext();
  const request = useAuthenticatedApi();
  const translations = useTranslations();
  const styles = useStyles();

  const { userID } = route.params;
  const isOwnProfile = userID === userData?._id;

  const [fetchedUser, setFetchedUser] = useState<UserResult | null>(null);
  const [isLoading, setIsLoading] = useState(!isOwnProfile);

  const loadUserProfile = useCallback(async () => {
    if (isOwnProfile) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await request(getUserProfileCall, userID);
      const data: UserProfileResponse = await response.json();

      if (response.ok) {
        setFetchedUser(data.user);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isOwnProfile, request, userID]);

  useEffect(() => {
    if (isOwnProfile) {
      setIsLoading(false);
      return;
    }

    loadUserProfile();
  }, [isOwnProfile, loadUserProfile]);

  const activeUser = isOwnProfile ? userData : fetchedUser;
  const displayUsername = activeUser?.username ?? "";
  const displayEmail = activeUser?.email ?? "";

  return (
    <LayoutProvider
      navbar={
        <NavBar
          text={translations["profile"]}
          onBackPress={navigation.goBack}
        />
      }
    >
      <LoadingWrapper isLoading={isLoading}>
        <View style={styles.container}>
          <Scroll
            manualTopRefresh={!isOwnProfile}
            isRefreshing={isLoading}
            onRefresh={loadUserProfile}
          >
            <View style={styles.headerCard}>
              <View style={styles.avatarCircle}>
                <Icon
                  icon="UserCircle"
                  size="large"
                  color="text-primary"
                />
              </View>
              <Typography
                text={displayUsername}
                variant="header-medium"
              />
              {Boolean(displayEmail) && (
                <Typography
                  text={displayEmail}
                  variant="body-small"
                  color="text-secondary"
                />
              )}
            </View>

            <View style={styles.section}>
              <Typography
                text={translations["accountDetails"]}
                variant="header-small"
              />

              <View style={styles.form}>
                <View style={styles.infoRow}>
                  <Typography
                    text={translations["username"]}
                    variant="body-small"
                    color="text-secondary"
                  />
                  <Typography
                    text={displayUsername}
                    variant="body-small"
                  />
                </View>

                {Boolean(displayEmail) && (
                  <View style={styles.infoRow}>
                    <Typography
                      text={translations["email"]}
                      variant="body-small"
                      color="text-secondary"
                    />
                    <Typography
                      text={displayEmail}
                      variant="body-small"
                    />
                  </View>
                )}
              </View>
            </View>
          </Scroll>
        </View>
      </LoadingWrapper>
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
    headerCard: {
      alignItems: "center",
      backgroundColor: theme.colors["background-secondary"],
      borderRadius: theme.spacing(2),
      padding: theme.spacing(4),
      gap: theme.spacing(1),
    },
    avatarCircle: {
      width: theme.spacing(16),
      aspectRatio: 1,
      borderRadius: theme.spacing(8),
      backgroundColor: theme.colors["background-primary"],
      justifyContent: "center",
      alignItems: "center",
      marginBottom: theme.spacing(1),
    },
    section: {
      gap: theme.spacing(2),
    },
    form: {
      gap: theme.spacing(2),
    },
    infoRow: {
      flex: 1,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
  });
};

export default UserProfile;
