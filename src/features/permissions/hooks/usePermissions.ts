import { skipToken, useMutation, useQuery } from "@apollo/client/react";

import { GET_PERMISSIONS, SET_ROLE } from "@/features/permissions/api/operations";
import type { Role } from "@/features/permissions/types";

export function usePermissions(workspaceId: string) {
  const query = useQuery(
    GET_PERMISSIONS,
    workspaceId
      ? { variables: { workspaceId }, fetchPolicy: "cache-and-network" as const }
      : skipToken,
  );

  const [setRoleMutation] = useMutation(SET_ROLE, {
    refetchQueries: () => [{ query: GET_PERMISSIONS, variables: { workspaceId } }],
  });

  async function changeRole(role: Role) {
    await setRoleMutation({ variables: { workspaceId, role } });
  }

  return {
    permissions: workspaceId ? query.data?.permissions : undefined,
    refetch: query.refetch,
    changeRole,
  };
}
