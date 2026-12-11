import { gql } from "@apollo/client";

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
