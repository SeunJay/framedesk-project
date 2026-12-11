import { useMemo, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GET_CONTENT_ITEM } from "@/features/content/api/operations";
import type { ContentItem, Visibility } from "@/features/content/types";

type ContentItemData = { contentItem: ContentItem };

export function useContentDetail(selectedId: string | null, workspaceId: string) {
  const [titleDraft, setTitleDraft] = useState("");
  const [visibilityDraft, setVisibilityDraft] = useState<Visibility>("PUBLIC");

  const query = useQuery<ContentItemData>(GET_CONTENT_ITEM, {
    variables: { id: selectedId ?? "" },
    skip: !selectedId,
    errorPolicy: "all",
  });

  const selectedItem = useMemo(() => {
    const item = query.data?.contentItem;
    if (!item) return null;
    if (item.workspaceId !== workspaceId) return null;
    return item;
  }, [query.data, workspaceId]);

  // Sync drafts when the loaded item changes (same semantics as the original App).
  const syncKey = selectedItem
    ? `${selectedItem.id}:${selectedItem.title}:${selectedItem.visibility}`
    : "";
  const [lastSyncKey, setLastSyncKey] = useState("");
  if (selectedItem && syncKey !== lastSyncKey) {
    setLastSyncKey(syncKey);
    setTitleDraft(selectedItem.title);
    setVisibilityDraft(selectedItem.visibility);
  }

  return {
    selectedItem,
    loading: query.loading,
    error: query.error,
    refetch: query.refetch,
    titleDraft,
    setTitleDraft,
    visibilityDraft,
    setVisibilityDraft,
  };
}
