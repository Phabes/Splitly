import { ADD_MEMBERS_SEARCH_DELAY } from "@/app/constants/pagination";
import { useCallback, useEffect, useState } from "react";
import { useFriendsList } from "./useFriendsList";

export const useAddMembersData = (groupID?: string) => {
  const [searchQuery, setSearchQuery] = useState("");

  const {
    friends,
    isSearching,
    setIsSearching,
    isLoadingMore,
    hasMore,
    fetchFriends,
  } = useFriendsList(searchQuery, groupID);

  useEffect(() => {
    setIsSearching(true);

    const delayDebounceFn = setTimeout(() => {
      fetchFriends(true, [], searchQuery);
    }, ADD_MEMBERS_SEARCH_DELAY);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, fetchFriends, setIsSearching]);

  const loadUsers = useCallback(
    async (isRefresh: boolean = false) => {
      if (isSearching) {
        return;
      }

      if (isRefresh) {
        await fetchFriends(true, [], searchQuery);
        return;
      }

      const friendRecordIDs = friends.map((f) => f._id);
      await fetchFriends(false, friendRecordIDs, searchQuery);
    },
    [isSearching, friends, fetchFriends, searchQuery],
  );

  return {
    searchQuery,
    setSearchQuery,
    friends,
    hasMore,
    isSearching,
    isLoadingMore,
    loadUsers,
  };
};

export default useAddMembersData;
