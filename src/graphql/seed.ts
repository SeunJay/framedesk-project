import type { ContentItem, Role, Workspace } from "./types";

export const seedWorkspaces: Workspace[] = [
  { id: "ws-alpha", name: "Alpha Studio" },
  { id: "ws-beta", name: "Beta Channel" },
];

export const seedContent: ContentItem[] = [
  {
    id: "c1",
    workspaceId: "ws-alpha",
    title: "Launch Announcement Reel",
    type: "VIDEO",
    publicationStatus: "PUBLISHED",
    visibility: "PUBLIC",
    processingStatus: "READY",
    updatedAt: "2026-12-01T09:00:00.000Z",
  },
  {
    id: "c2",
    workspaceId: "ws-alpha",
    title: "Behind the Scenes Photo Set",
    type: "IMAGE",
    publicationStatus: "DRAFT",
    visibility: "PRIVATE",
    processingStatus: "READY",
    updatedAt: "2026-12-02T09:00:00.000Z",
  },
  {
    id: "c3",
    workspaceId: "ws-alpha",
    title: "Trailer Cut v2",
    type: "VIDEO",
    publicationStatus: "DRAFT",
    visibility: "PUBLIC",
    processingStatus: "PROCESSING",
    updatedAt: "2026-12-03T09:00:00.000Z",
  },
  {
    id: "c4",
    workspaceId: "ws-alpha",
    title: "Interview Transcript",
    type: "ARTICLE",
    publicationStatus: "ARCHIVED",
    visibility: "PRIVATE",
    processingStatus: "READY",
    updatedAt: "2026-12-04T09:00:00.000Z",
  },
  {
    id: "c5",
    workspaceId: "ws-beta",
    title: "Beta Launch Teaser",
    type: "VIDEO",
    publicationStatus: "DRAFT",
    visibility: "PUBLIC",
    processingStatus: "READY",
    updatedAt: "2026-12-05T09:00:00.000Z",
  },
  {
    id: "c6",
    workspaceId: "ws-beta",
    title: "Product Shot Pack",
    type: "IMAGE",
    publicationStatus: "PUBLISHED",
    visibility: "PRIVATE",
    processingStatus: "READY",
    updatedAt: "2026-12-06T09:00:00.000Z",
  },
];

export const seedRole: Role = "OWNER";
