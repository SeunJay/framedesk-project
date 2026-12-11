export type Role = "OWNER" | "EDITOR" | "VIEWER";
export type ProcessingStatus = "READY" | "PROCESSING" | "FAILED";
export type PublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type Visibility = "PUBLIC" | "PRIVATE";

export interface Workspace {
  id: string;
  name: string;
}

export interface ContentItem {
  id: string;
  workspaceId: string;
  title: string;
  type: string;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  processingStatus: ProcessingStatus;
  updatedAt: string;
}

export interface Permissions {
  workspaceId: string;
  role: Role;
  canView: boolean;
  canEdit: boolean;
  canPublish: boolean;
  canUnpublish: boolean;
}
