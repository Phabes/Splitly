import { ResponseCodeKeys } from "@/app/constants/responseCodeKeys";
import {
  Currency,
  FriendRequestResult,
  FriendResult,
  GroupDetailsResult,
  GroupMemberResult,
  GroupRequestResult,
  GroupResult,
  UserResult,
} from "./entityResults";

export type ResponseMessage = {
  code: ResponseCodeKeys;
  message: string;
};

export type VerifyUserResponse = ResponseMessage & {
  user: UserResult;
};

export type RefreshUserResponse = ResponseMessage & {
  userToken: string;
  refreshToken: string;
  user: UserResult;
};

export type SignInResponse = ResponseMessage & {
  userToken: string;
  refreshToken: string;
  user: UserResult;
};

export type SignInFailResponse = ResponseMessage & {
  errorFields: Array<{
    field: "username" | "password";
    code: "userNotFound" | "invalidPassword";
    message: string;
  }>;
};

export type UserProfileResponse = ResponseMessage & {
  user: UserResult;
};

export type CurrencyListResponse = ResponseMessage & {
  currencies: Currency[];
};

export type AddFriendResponse = ResponseMessage & {
  users: UserResult[];
  hasMore: boolean;
};

export type FriendsResponse = ResponseMessage & {
  friends: FriendResult[];
  hasMore: boolean;
  pendingRequestsCount: number;
};

export type FriendRequestsResponse = ResponseMessage & {
  requests: FriendRequestResult[];
  hasMore: boolean;
};

export type GroupsResponse = ResponseMessage & {
  groups: GroupResult[];
  hasMore: boolean;
  pendingRequestsCount: number;
};

export type GroupRequestsResponse = ResponseMessage & {
  requests: GroupRequestResult[];
  hasMore: boolean;
};

export type GroupDetailsResponse = ResponseMessage & {
  groupDetails: GroupDetailsResult;
};

export type EditGroupDetailsResponse = ResponseMessage & {
  groupDetails: Omit<
    GroupDetailsResult,
    "members" | "bills" | "billsPagination"
  >;
};

export type AddMembersCandidatesResponse = ResponseMessage & {
  friends: FriendResult[];
  hasMore: boolean;
};

export type GroupMembersResponse = ResponseMessage & {
  members: GroupMemberResult[];
};

export type RemoveMemberResponse = GroupMembersResponse & {
  isSelfLeave: boolean;
};

export type GroupBillDetailsResponse = ResponseMessage & {
  baseCurrency: string;
  members: UserResult[];
};

export type UpdateMemberRoleResponse = ResponseMessage & {
  members: GroupMemberResult[];
};

export type TransferOwnershipResponse = UpdateMemberRoleResponse;

export default function Index() {
  return null;
}
