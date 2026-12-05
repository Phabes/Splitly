import { useAuthenticatedApi, useGroupContext } from "@/app/hooks";
import { getGroupMembersCall } from "@/app/services";
import { GroupMembersResponse } from "@/app/types";
import { useCallback, useState } from "react";

export const useLoadMembers = () => {
  const { groupDetails, setGroupMembers, groupID } = useGroupContext();
  const request = useAuthenticatedApi();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadMembers = useCallback(
    async (_isRefresh: boolean = false) => {
      if (!groupID || isRefreshing) {
        return;
      }

      setIsRefreshing(true);
      try {
        const response = await request(getGroupMembersCall, groupID);
        const data: GroupMembersResponse = await response.json();

        if (response.ok) {
          setGroupMembers(data.members);
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [groupDetails?._id, isRefreshing, request, setGroupMembers],
  );

  return {
    loadMembers,
    isRefreshing,
  };
};

export default useLoadMembers;
