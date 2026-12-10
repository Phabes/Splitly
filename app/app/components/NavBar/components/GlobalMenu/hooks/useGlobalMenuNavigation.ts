import { useCallback } from "react";
import { NavigationState, PartialState } from "@react-navigation/native";
import { useAppNavigation } from "@/app/hooks";
import { AppStackParamList } from "@/app/navigation/AppNavigation/AppNavigationProps";

type AnyNavState = NavigationState | PartialState<NavigationState>;

const GLOBAL_MENU_SCREENS = ["UserProfile", "Settings"] as const;

export const findActiveRouteName = (
  state: AnyNavState | undefined,
): string | undefined => {
  if (!state?.routes?.length) {
    return undefined;
  }

  const activeIndex: number = typeof state.index === "number" ? state.index : 0;
  const currentRoute = state.routes[activeIndex];

  if (!currentRoute) {
    return undefined;
  }

  if (currentRoute.state) {
    return findActiveRouteName(currentRoute.state);
  }

  return currentRoute.name;
};

export const useGlobalMenuNavigation = (onClose: () => void) => {
  const navigation = useAppNavigation();

  const getActiveRouteName = useCallback((): string | undefined => {
    return findActiveRouteName(navigation.getState());
  }, [navigation]);

  const navigateFromGlobalMenu = useCallback(
    <RouteName extends keyof AppStackParamList>(
      ...args: undefined extends AppStackParamList[RouteName]
        ? [screen: RouteName, params?: AppStackParamList[RouteName]]
        : [screen: RouteName, params: AppStackParamList[RouteName]]
    ): void => {
      const [screen, params] = args;
      const currentRouteName = getActiveRouteName();
      const isAlreadyInMenuScreen =
        currentRouteName !== undefined &&
        (GLOBAL_MENU_SCREENS as readonly string[]).includes(currentRouteName);

      onClose();

      if (isAlreadyInMenuScreen) {
        if (params !== undefined) {
          (navigation.replace as (name: string, routeParams?: object) => void)(
            screen,
            params as object,
          );
        } else {
          (navigation.replace as (name: string) => void)(screen);
        }
      } else if (params !== undefined) {
        (navigation.navigate as (name: string, routeParams?: object) => void)(
          screen,
          params as object,
        );
      } else {
        (navigation.navigate as (name: string) => void)(screen);
      }
    },
    [getActiveRouteName, navigation, onClose],
  );

  return { navigateFromGlobalMenu, getActiveRouteName };
};
