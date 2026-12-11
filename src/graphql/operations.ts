import { gql } from "@apollo/client";

export const GET_WORKSPACES = gql`
  query GetWorkspaces {
    workspaces {
      id
      name
    }
  }
`;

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

export const GET_WORKSPACE_CONTENT = gql`
  query GetWorkspaceContent($workspaceId: ID!) {
    content(workspaceId: $workspaceId) {
      id
      workspaceId
      title
      type
      publicationStatus
      visibility
      processingStatus
      updatedAt
    }
  }
`;

export const GET_CONTENT_ITEM = gql`
  query GetContentItem($id: ID!) {
    contentItem(id: $id) {
      id
      workspaceId
      title
      type
      publicationStatus
      visibility
      processingStatus
      updatedAt
    }
  }
`;

export const UPDATE_CONTENT = gql`
  mutation UpdateContent($id: ID!, $title: String, $visibility: Visibility) {
    updateContent(id: $id, title: $title, visibility: $visibility) {
      id
      workspaceId
      title
      type
      publicationStatus
      visibility
      processingStatus
      updatedAt
    }
  }
`;

export const PUBLISH_CONTENT = gql`
  mutation PublishContent($id: ID!, $idempotencyKey: String!) {
    publishContent(id: $id, idempotencyKey: $idempotencyKey) {
      id
      workspaceId
      title
      type
      publicationStatus
      visibility
      processingStatus
      updatedAt
    }
  }
`;

export const UNPUBLISH_CONTENT = gql`
  mutation UnpublishContent($id: ID!, $idempotencyKey: String!) {
    unpublishContent(id: $id, idempotencyKey: $idempotencyKey) {
      id
      workspaceId
      title
      type
      publicationStatus
      visibility
      processingStatus
      updatedAt
    }
  }
`;
