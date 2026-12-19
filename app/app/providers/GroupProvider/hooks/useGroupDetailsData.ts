import { useAuthContext, useAuthenticatedApi } from "@/app/hooks";
import { getGroupDetailsCall } from "@/app/services";
import {
  GroupDetailsResponse,
  GroupDetailsResult,
  GroupMemberResult,
  ResponseMessage,
} from "@/app/types";
import { useEffect, useState } from "react";

export const useGroupDetailsData = (groupID: string) => {
  const request = useAuthenticatedApi();
  const { userData } = useAuthContext();

  const [isLoading, setIsLoading] = useState(true);
  const [groupDetails, setGroupDetails] = useState<GroupDetailsResult | null>(
    null,
  );

  const setGroupUpdates = (
    updatedDetails: Omit<GroupDetailsResult, "members">,
  ) => {
    setGroupDetails((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        ...updatedDetails,
      };
    });
  };

  const setGroupMembers = (newMembers: GroupMemberResult[]) => {
    setGroupDetails((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        members: newMembers,
      };
    });
  };

  useEffect(() => {
    let isCancelled = false;

    const fetchDetails = async () => {
      setIsLoading(true);

      try {
        const response = await request(getGroupDetailsCall, groupID, []);

        if (!response.ok) {
          const data: ResponseMessage = await response.json();
          throw new Error(data.message);
        }

        const data: GroupDetailsResponse = await response.json();

        if (!isCancelled) {
          setGroupDetails(data.groupDetails);
        }
      } catch (error) {
        if (!isCancelled) {
          // Error during fetching group details
          console.error(error);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isCancelled = true;
    };
  }, [groupID, request]);

  const currentMember = groupDetails?.members.find(
    (member) => member._id === userData?._id || member._id === userData?._id,
  );

  const userRole = currentMember ? currentMember.role : "member";

  return {
    isLoading,
    userRole,
    groupDetails,
    setGroupUpdates,
    setGroupMembers,
  };
};

export default useGroupDetailsData;
