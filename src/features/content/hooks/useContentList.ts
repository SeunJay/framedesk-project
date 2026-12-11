import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GET_WORKSPACE_CONTENT } from "@/features/content/api/operations";
import { allContentFilters } from "@/features/content/types";
import type { ContentFilters, ContentItem } from "@/features/content/types";

type ContentListData = { content: ContentItem[] };

export function useContentList(workspaceId: string, canView: boolean | undefined) {
  const [filters, setFilters] = useState<ContentFilters>(allContentFilters);

  const query = useQuery<ContentListData>(GET_WORKSPACE_CONTENT, {
    variables: { workspaceId },
    skip: !workspaceId || !canView,
    errorPolicy: "all",
  });

  const visibleItems = useMemo(() => {
    const allItems = query.data?.content ?? [];
    return allItems.filter((item) => {
      if (item.workspaceId !== workspaceId) return false;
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
  }, [query.data, workspaceId, filters]);

  return {
    items: visibleItems,
    loading: query.loading,
    error: query.error,
    refetch: query.refetch,
    filters,
    setFilters,
  };
}
