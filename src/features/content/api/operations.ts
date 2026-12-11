import { gql, type TypedDocumentNode } from "@apollo/client";
import type { Visibility } from "@/features/content/types";

export type { ContentItem } from "@/features/content/types";

export type GetWorkspaceContentData = { content: import("@/features/content/types").ContentItem[] };
export type GetWorkspaceContentVars = { workspaceId: string };
export type GetContentItemData = { contentItem: import("@/features/content/types").ContentItem };
export type GetContentItemVars = { id: string };
export type UpdateContentData = { updateContent: import("@/features/content/types").ContentItem };
export type UpdateContentVars = { id: string; title?: string; visibility?: Visibility };
export type PublishContentData = { publishContent: import("@/features/content/types").ContentItem };
export type PublishContentVars = { id: string; idempotencyKey: string };
export type UnpublishContentData = {
  unpublishContent: import("@/features/content/types").ContentItem;
};
export type UnpublishContentVars = { id: string; idempotencyKey: string };

const ITEM_FIELDS = `
  id
  workspaceId
  title
  type
  publicationStatus
  visibility
  processingStatus
  updatedAt
`;

export const GET_WORKSPACE_CONTENT: TypedDocumentNode<
  GetWorkspaceContentData,
  GetWorkspaceContentVars
> = gql`
  query GetWorkspaceContent($workspaceId: ID!) {
    content(workspaceId: $workspaceId) {
      ${ITEM_FIELDS}
    }
  }
`;

export const GET_CONTENT_ITEM: TypedDocumentNode<GetContentItemData, GetContentItemVars> = gql`
  query GetContentItem($id: ID!) {
    contentItem(id: $id) {
      ${ITEM_FIELDS}
    }
  }
`;

export const UPDATE_CONTENT: TypedDocumentNode<UpdateContentData, UpdateContentVars> = gql`
  mutation UpdateContent($id: ID!, $title: String, $visibility: Visibility) {
    updateContent(id: $id, title: $title, visibility: $visibility) {
      ${ITEM_FIELDS}
    }
  }
`;

export const PUBLISH_CONTENT: TypedDocumentNode<PublishContentData, PublishContentVars> = gql`
  mutation PublishContent($id: ID!, $idempotencyKey: String!) {
    publishContent(id: $id, idempotencyKey: $idempotencyKey) {
      ${ITEM_FIELDS}
    }
  }
`;

export const UNPUBLISH_CONTENT: TypedDocumentNode<UnpublishContentData, UnpublishContentVars> = gql`
  mutation UnpublishContent($id: ID!, $idempotencyKey: String!) {
    unpublishContent(id: $id, idempotencyKey: $idempotencyKey) {
      ${ITEM_FIELDS}
    }
  }
`;
