import { gql, type TypedDocumentNode } from "@apollo/client";
import type { Permissions, Role } from "@/features/permissions/types";

export type GetPermissionsData = { permissions: Permissions };
export type GetPermissionsVars = { workspaceId: string };
export type SetRoleData = { setRole: Permissions };
export type SetRoleVars = { workspaceId: string; role: Role };

const PERMISSIONS_FIELDS = `
  workspaceId
  role
  canView
  canEdit
  canPublish
  canUnpublish
`;

export const GET_PERMISSIONS: TypedDocumentNode<GetPermissionsData, GetPermissionsVars> = gql`
  query GetPermissions($workspaceId: ID!) {
    permissions(workspaceId: $workspaceId) {
      ${PERMISSIONS_FIELDS}
    }
  }
`;

export const SET_ROLE: TypedDocumentNode<SetRoleData, SetRoleVars> = gql`
  mutation SetRole($workspaceId: ID!, $role: Role!) {
    setRole(workspaceId: $workspaceId, role: $role) {
      ${PERMISSIONS_FIELDS}
    }
  }
`;
