import {
  useAppNavigation,
  useAuthenticatedApi,
  useLoadingContext,
  useTranslations,
} from "@/app/hooks";
import { sendFriendRequestCall } from "@/app/services";
import { ResponseMessage, UserResult } from "@/app/types";
import { Dispatch, SetStateAction } from "react";

export const useFriendActions = (
  setUsers: Dispatch<SetStateAction<UserResult[]>>,
) => {
  const request = useAuthenticatedApi();
  const { showLoading, hideLoading } = useLoadingContext();
  const navigation = useAppNavigation();
  const translations = useTranslations();

  const handleAddFriend = async (userID: string) => {
    showLoading(translations["sendingFriendRequest"]);

    try {
      const response = await request(sendFriendRequestCall, userID);

      if (response.ok) {
        setUsers((prev) => prev.filter((e) => e._id !== userID));
      } else if (response.status === 409) {
        const data: ResponseMessage = await response.json();
        if (
          data.code === "post/sendFriendRequest/friendshipAlreadyExists" ||
          data.code === "post/sendFriendRequest/friendRequestPending"
        ) {
          setUsers((prev) => prev.filter((e) => e._id !== userID));
        }
      } else {
        const data: ResponseMessage = await response.json();
        throw new Error(data.message);
      }
    } catch (error) {
      // Error during sending friend request
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleShowUserProfile = (userID: string) => {
    navigation.navigate("UserProfile", { userID });
  };

  return {
    handleAddFriend,
    handleShowUserProfile,
  };
};

export default useFriendActions;
