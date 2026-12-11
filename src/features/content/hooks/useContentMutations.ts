import { useRef, useState } from "react";
import { useMutation } from "@apollo/client/react";

import {
  GET_CONTENT_ITEM,
  GET_WORKSPACE_CONTENT,
  PUBLISH_CONTENT,
  UNPUBLISH_CONTENT,
  UPDATE_CONTENT,
} from "@/features/content/api/operations";
import { GET_PERMISSIONS } from "@/features/permissions";
import type { Visibility } from "@/features/content/types";

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `key-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function useContentMutations({
  workspaceId,
  selectedId,
  onPermissionRefetch,
  onDetailRefetch,
}: {
  workspaceId: string;
  selectedId: string | null;
  onPermissionRefetch: () => void;
  onDetailRefetch: () => Promise<unknown>;
}) {
  const [unknownIds, setUnknownIds] = useState<Set<string>>(new Set());
  const [publishError, setPublishError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const publishKeyRef = useRef<Map<string, string>>(new Map());

  const [updateContent, { loading: saving }] = useMutation(UPDATE_CONTENT, {
    refetchQueries: selectedId
      ? [
          { query: GET_CONTENT_ITEM, variables: { id: selectedId } },
          { query: GET_WORKSPACE_CONTENT, variables: { workspaceId } },
        ]
      : [{ query: GET_WORKSPACE_CONTENT, variables: { workspaceId } }],
  });
  const [publishContent, { loading: publishing }] = useMutation(PUBLISH_CONTENT, {
    refetchQueries: selectedId
      ? [
          { query: GET_CONTENT_ITEM, variables: { id: selectedId } },
          { query: GET_WORKSPACE_CONTENT, variables: { workspaceId } },
          { query: GET_PERMISSIONS, variables: { workspaceId } },
        ]
      : [{ query: GET_WORKSPACE_CONTENT, variables: { workspaceId } }],
  });
  const [unpublishContent, { loading: unpublishing }] = useMutation(UNPUBLISH_CONTENT, {
    refetchQueries: selectedId
      ? [
          { query: GET_CONTENT_ITEM, variables: { id: selectedId } },
          { query: GET_WORKSPACE_CONTENT, variables: { workspaceId } },
        ]
      : [{ query: GET_WORKSPACE_CONTENT, variables: { workspaceId } }],
  });

  function clearInterruptions() {
    setPublishError(null);
    setMutationError(null);
    setUnknownIds(new Set());
    publishKeyRef.current.clear();
  }

  function keyFor(id: string): string {
    let key = publishKeyRef.current.get(id);
    if (!key) {
      key = newKey();
      publishKeyRef.current.set(id, key);
    }
    return key;
  }

  function markUnknown(id: string, message: string) {
    setUnknownIds((prev) => new Set(prev).add(id));
    setPublishError(message);
  }

  function clearUnknown(id: string) {
    setUnknownIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    publishKeyRef.current.delete(id);
  }

  async function save(id: string, title: string, visibility: Visibility) {
    setMutationError(null);
    try {
      if (!title.trim()) {
        setMutationError("Please enter a title before saving.");
        return;
      }
      await updateContent({ variables: { id, title, visibility } });
    } catch (err) {
      setMutationError(err instanceof Error ? err.message : "Save failed. Please try again.");
      onPermissionRefetch();
    }
  }

  async function publish(id: string) {
    setPublishError(null);
    try {
      await publishContent({ variables: { id, idempotencyKey: keyFor(id) } });
      clearUnknown(id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Publish failed. Please try again.";
      if (/timeout/i.test(message) || /network/i.test(message)) {
        markUnknown(id, "Outcome unknown. Check the status to see what the server confirmed.");
      } else {
        setPublishError(message);
        onPermissionRefetch();
        void onDetailRefetch();
      }
    }
  }

  async function unpublish(id: string) {
    setPublishError(null);
    try {
      await unpublishContent({ variables: { id, idempotencyKey: keyFor(id) } });
      clearUnknown(id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unpublish failed. Please try again.";
      if (/timeout/i.test(message) || /network/i.test(message)) {
        markUnknown(id, "Outcome unknown. Check the status to see what the server confirmed.");
      } else {
        setPublishError(message);
        onPermissionRefetch();
        void onDetailRefetch();
      }
    }
  }

  async function checkStatus(id: string) {
    const result = (await onDetailRefetch()) as { data?: { contentItem?: unknown } };
    if (result.data?.contentItem) {
      clearUnknown(id);
      setPublishError(null);
    }
  }

  return {
    unknownIds,
    isUnknown: (id: string) => unknownIds.has(id),
    publishError,
    setPublishError,
    saveError: mutationError,
    saving,
    publishing,
    unpublishing,
    clearInterruptions,
    clearMessages: () => {
      setPublishError(null);
      setMutationError(null);
    },
    save,
    publish,
    unpublish,
    checkStatus,
  };
}
