import { gql } from "@apollo/client";

export const GET_PERMISSIONS = gql`
  query GetPermissions($workspaceId: ID!) {
    permissions(workspaceId: $workspaceId) {
      workspaceId
      role
      canView
      canEdit
      canPublish
      canUnpublish
    }
  }
`;

export const SET_ROLE = gql`
  mutation SetRole($workspaceId: ID!, $role: Role!) {
    setRole(workspaceId: $workspaceId, role: $role) {
      workspaceId
      role
      canView
      canEdit
      canPublish
      canUnpublish
    }
  }
`;
