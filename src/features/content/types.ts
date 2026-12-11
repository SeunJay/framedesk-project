export type {
  ContentItem,
  ProcessingStatus,
  PublicationStatus,
  Visibility,
} from "@/shared/graphql/types";

export interface ContentFilters {
  search: string;
  type: string;
  publicationStatus: string;
  visibility: string;
  processingStatus: string;
}

export const allContentFilters: ContentFilters = {
  search: "",
  type: "ALL",
  publicationStatus: "ALL",
  visibility: "ALL",
  processingStatus: "ALL",
};
