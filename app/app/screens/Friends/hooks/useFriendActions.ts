import { useAppNavigation } from "@/app/hooks";

export const useFriendActions = () => {
  const navigation = useAppNavigation();

  const handleShowUserProfile = (userID: string) => {
    navigation.navigate("UserProfile", { userID });
  };

  return {
    handleShowUserProfile,
  };
};

export default useFriendActions;
