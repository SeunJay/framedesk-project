import { useMutation, useQuery } from "@apollo/client/react";

import { GET_PERMISSIONS, SET_ROLE } from "@/features/permissions/api/operations";
import type { Permissions, Role } from "@/features/permissions/types";

type PermissionsData = { permissions: Permissions };

export function usePermissions(workspaceId: string) {
  const query = useQuery<PermissionsData>(GET_PERMISSIONS, {
    variables: { workspaceId },
    skip: !workspaceId,
    fetchPolicy: "cache-and-network",
  });

  const [setRoleMutation] = useMutation(SET_ROLE, {
    refetchQueries: () => [{ query: GET_PERMISSIONS, variables: { workspaceId } }] as never,
  });

  async function changeRole(role: Role) {
    await setRoleMutation({ variables: { workspaceId, role } });
  }

  return { permissions: query.data?.permissions, refetch: query.refetch, changeRole };
}
