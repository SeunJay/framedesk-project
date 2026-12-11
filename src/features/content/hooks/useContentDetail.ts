import { useMemo, useState } from "react";
import { skipToken, useQuery } from "@apollo/client/react";

import { GET_CONTENT_ITEM } from "@/features/content/api/operations";
import type { Visibility } from "@/features/content/types";

export function useContentDetail(selectedId: string | null, workspaceId: string) {
  const [titleDraft, setTitleDraft] = useState("");
  const [visibilityDraft, setVisibilityDraft] = useState<Visibility>("PUBLIC");

  const query = useQuery(
    GET_CONTENT_ITEM,
    selectedId ? { variables: { id: selectedId }, errorPolicy: "all" as const } : skipToken,
  );

  const selectedItem = useMemo(() => {
    if (!selectedId) return null;
    const item = query.data?.contentItem;
    if (!item) return null;
    if (item.workspaceId !== workspaceId) return null;
    return item;
  }, [query.data, workspaceId, selectedId]);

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
