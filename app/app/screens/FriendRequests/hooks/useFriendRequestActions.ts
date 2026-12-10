import {
  useAppNavigation,
  useAuthenticatedApi,
  useLoadingContext,
  useTranslations,
} from "@/app/hooks";
import { respondToFriendRequestCall } from "@/app/services";
import { FriendRequestResult, ResponseMessage } from "@/app/types";
import { Dispatch, SetStateAction } from "react";

export const useFriendRequestActions = (
  setFriendRequests: Dispatch<SetStateAction<FriendRequestResult[]>>,
) => {
  const request = useAuthenticatedApi();
  const { showLoading, hideLoading } = useLoadingContext();
  const navigation = useAppNavigation();
  const translations = useTranslations();

  const handleAcceptFriendRequest = async (friendRequestID: string) => {
    showLoading(translations["acceptingFriendRequest"]);

    try {
      const response = await request(
        respondToFriendRequestCall,
        friendRequestID,
        "accepted",
      );

      if (response.ok) {
        setFriendRequests((prev) =>
          prev.filter((e) => e._id !== friendRequestID),
        );
      } else if (response.status >= 400 && response.status < 500) {
        setFriendRequests((prev) =>
          prev.filter((e) => e._id !== friendRequestID),
        );
      } else {
        const data: ResponseMessage = await response.json();
        throw new Error(data.message);
      }
    } catch (error) {
      // Error during accepting friend request
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleRejectFriendRequest = async (friendRequestID: string) => {
    showLoading(translations["rejectingFriendRequest"]);

    try {
      const response = await request(
        respondToFriendRequestCall,
        friendRequestID,
        "rejected",
      );

      if (response.ok) {
        setFriendRequests((prev) =>
          prev.filter((e) => e._id !== friendRequestID),
        );
      } else if (response.status >= 400 && response.status < 500) {
        setFriendRequests((prev) =>
          prev.filter((e) => e._id !== friendRequestID),
        );
      } else {
        const data: ResponseMessage = await response.json();
        throw new Error(data.message);
      }
    } catch (error) {
      // Error during rejecting friend request
      console.error(error);
    } finally {
      hideLoading();
    }
  };

  const handleShowUserProfile = (userID: string) => {
    navigation.navigate("UserProfile", { userID });
  };

  return {
    handleAcceptFriendRequest,
    handleRejectFriendRequest,
    handleShowUserProfile,
  };
};

export default useFriendRequestActions;
