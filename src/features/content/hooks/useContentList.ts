import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GET_WORKSPACE_CONTENT } from "@/features/content/api/operations";
import { allContentFilters } from "@/features/content/types";
import type { ContentFilters, ContentItem } from "@/features/content/types";

type ContentListData = { content: ContentItem[] };

export function filtersAreActive(filters: ContentFilters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.type !== allContentFilters.type ||
    filters.publicationStatus !== allContentFilters.publicationStatus ||
    filters.visibility !== allContentFilters.visibility ||
    filters.processingStatus !== allContentFilters.processingStatus
  );
}

export function useContentList(workspaceId: string) {
  const [filters, setFilters] = useState<ContentFilters>(allContentFilters);
  const [previousWorkspaceId, setPreviousWorkspaceId] = useState(workspaceId);

  if (previousWorkspaceId !== workspaceId) {
    setPreviousWorkspaceId(workspaceId);
    setFilters(allContentFilters);
  }

  const query = useQuery<ContentListData>(GET_WORKSPACE_CONTENT, {
    variables: { workspaceId },
    skip: !workspaceId,
    errorPolicy: "all",
  });

  const workspaceItems = useMemo(() => {
    const allItems = query.data?.content ?? [];
    return allItems.filter((item) => item.workspaceId === workspaceId);
  }, [query.data, workspaceId]);

  const visibleItems = useMemo(() => {
    return workspaceItems.filter((item) => {
      if (filters.search && !item.title.toLowerCase().includes(filters.search.toLowerCase())) {
        return false;
      }
      if (filters.type !== "ALL" && item.type !== filters.type) return false;
      if (
        filters.publicationStatus !== "ALL" &&
        item.publicationStatus !== filters.publicationStatus
      ) {
        return false;
      }
      if (filters.visibility !== "ALL" && item.visibility !== filters.visibility) return false;
      if (
        filters.processingStatus !== "ALL" &&
        item.processingStatus !== filters.processingStatus
      ) {
        return false;
      }
      return true;
    });
  }, [workspaceItems, filters]);

  return {
    items: visibleItems,
    totalCount: workspaceItems.length,
    hasActiveFilters: filtersAreActive(filters),
    loading: query.loading,
    error: query.error,
    refetch: query.refetch,
    filters,
    setFilters,
    resetFilters: () => setFilters(allContentFilters),
  };
}
