import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation, useApolloClient } from "@apollo/client/react";
import {
  GET_WORKSPACES,
  GET_PERMISSIONS,
  SET_ROLE,
  GET_WORKSPACE_CONTENT,
  GET_CONTENT_ITEM,
  UPDATE_CONTENT,
  PUBLISH_CONTENT,
  UNPUBLISH_CONTENT,
} from "./graphql/operations";
import type { ContentItem, Role, Workspace } from "./graphql/types";
import { ScenarioPanel } from "./components/ScenarioPanel";

type WorkspacesData = { workspaces: Workspace[] };
type PermissionsData = {
  permissions: {
    workspaceId: string;
    role: Role;
    canView: boolean;
    canEdit: boolean;
    canPublish: boolean;
    canUnpublish: boolean;
  };
};
type ContentListData = { content: ContentItem[] };
type ContentItemData = { contentItem: ContentItem };

function newKey(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `key-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const client = useApolloClient();
  const [workspaceId, setWorkspaceId] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState("ALL");
  const [processingFilter, setProcessingFilter] = useState("ALL");
  const [titleDraft, setTitleDraft] = useState("");
  const [visibilityDraft, setVisibilityDraft] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");
  const [unknownIds, setUnknownIds] = useState<Set<string>>(new Set());
  const [publishError, setPublishError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const publishKeyRef = useRef<Map<string, string>>(new Map());

  const workspacesQuery = useQuery<WorkspacesData>(GET_WORKSPACES);
  const workspaces = workspacesQuery.data?.workspaces ?? [];

  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, workspaceId]);

  const permissionsQuery = useQuery<PermissionsData>(GET_PERMISSIONS, {
    variables: { workspaceId },
    skip: !workspaceId,
    fetchPolicy: "cache-and-network",
  });
  const permissions = permissionsQuery.data?.permissions;

  const listQuery = useQuery<ContentListData>(GET_WORKSPACE_CONTENT, {
    variables: { workspaceId },
    skip: !workspaceId || !permissions?.canView,
    errorPolicy: "all",
  });

  const detailQuery = useQuery<ContentItemData>(GET_CONTENT_ITEM, {
    variables: { id: selectedId ?? "" },
    skip: !selectedId,
    errorPolicy: "all",
  });

  const [setRole] = useMutation(SET_ROLE, {
    refetchQueries: () => [{ query: GET_PERMISSIONS, variables: { workspaceId } }] as never,
  });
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

  const selectedItem = useMemo(() => {
    const item = detailQuery.data?.contentItem;
    if (!item) return null;
    if (item.workspaceId !== workspaceId) return null;
    return item;
  }, [detailQuery.data, workspaceId]);

  useEffect(() => {
    if (selectedItem) {
      setTitleDraft(selectedItem.title);
      setVisibilityDraft(selectedItem.visibility);
    }
  }, [selectedItem?.id, selectedItem?.title, selectedItem?.visibility]);

  const allItems = listQuery.data?.content ?? [];
  const visibleItems = allItems.filter((item) => {
    if (item.workspaceId !== workspaceId) return false;
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
    if (statusFilter !== "ALL" && item.publicationStatus !== statusFilter) return false;
    if (visibilityFilter !== "ALL" && item.visibility !== visibilityFilter) return false;
    if (processingFilter !== "ALL" && item.processingStatus !== processingFilter) return false;
    return true;
  });

  function switchWorkspace(nextId: string) {
    setWorkspaceId(nextId);
    setSelectedId(null);
    setPublishError(null);
    setSaveError(null);
    setUnknownIds(new Set());
    publishKeyRef.current.clear();
    void client.query({ query: GET_PERMISSIONS, variables: { workspaceId: nextId }, fetchPolicy: "network-only" }).catch(() => undefined);
    void client.query({ query: GET_WORKSPACE_CONTENT, variables: { workspaceId: nextId }, fetchPolicy: "network-only" }).catch(() => undefined);
  }

  async function handleRoleChange(nextRole: Role) {
    setPublishError(null);
    await setRole({ variables: { workspaceId, role: nextRole } });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!selectedItem) return;
    setSaveError(null);
    try {
      await updateContent({
        variables: { id: selectedItem.id, title: titleDraft, visibility: visibilityDraft },
      });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Save failed. Please try again.");
    }
  }

  function keyFor(id: string): string {
    let key = publishKeyRef.current.get(id);
    if (!key) {
      key = newKey();
      publishKeyRef.current.set(id, key);
    }
    return key;
  }

  async function handlePublish() {
    if (!selectedItem) return;
    setPublishError(null);
    const id = selectedItem.id;
    try {
      await publishContent({ variables: { id, idempotencyKey: keyFor(id) } });
      publishKeyRef.current.delete(id);
      setUnknownIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Publish failed. Please try again.";
      if (/timeout/i.test(message) || /network/i.test(message)) {
        setUnknownIds((prev) => new Set(prev).add(id));
        setPublishError("Outcome unknown. Check the status to see what the server confirmed.");
      } else {
        setPublishError(message);
        void permissionsQuery.refetch();
        void detailQuery.refetch();
      }
    }
  }

  async function handleUnpublish() {
    if (!selectedItem) return;
    setPublishError(null);
    const id = selectedItem.id;
    try {
      await unpublishContent({ variables: { id, idempotencyKey: keyFor(id) } });
      publishKeyRef.current.delete(id);
      setUnknownIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unpublish failed. Please try again.";
      if (/timeout/i.test(message) || /network/i.test(message)) {
        setUnknownIds((prev) => new Set(prev).add(id));
        setPublishError("Outcome unknown. Check the status to see what the server confirmed.");
      } else {
        setPublishError(message);
        void permissionsQuery.refetch();
        void detailQuery.refetch();
      }
    }
  }

  async function handleCheckStatus() {
    if (!selectedItem) return;
    const result = await detailQuery.refetch();
    if (result.data?.contentItem) {
      setUnknownIds((prev) => {
        const next = new Set(prev);
        next.delete(selectedItem.id);
        return next;
      });
      publishKeyRef.current.delete(selectedItem.id);
      setPublishError(null);
    }
  }

  const isUnknown = selectedItem ? unknownIds.has(selectedItem.id) : false;
  const isProcessing = selectedItem?.processingStatus === "PROCESSING";
  const canEdit = Boolean(permissions?.canEdit) && !isUnknown;
  const canPublish = Boolean(permissions?.canPublish) && !isProcessing && !isUnknown;
  const canUnpublish = Boolean(permissions?.canUnpublish) && !isUnknown;

  return (
    <main data-testid="app-shell">
      <header className="header">
        <h1>FrameDesk</h1>
        <p>Browse, edit and publish content across your workspaces.</p>
      </header>

      <div className="layout">
        <section className="panel" aria-label="Workspace controls">
          <label>
            Workspace
            <select
              aria-label="Workspace"
              value={workspaceId}
              onChange={(event) => switchWorkspace(event.target.value)}
            >
              {workspaces.map((workspace) => (
                <option key={workspace.id} value={workspace.id}>
                  {workspace.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Role
            <select
              aria-label="Role"
              value={permissions?.role ?? "OWNER"}
              onChange={(event) => void handleRoleChange(event.target.value as Role)}
            >
              <option value="OWNER">Owner</option>
              <option value="EDITOR">Editor</option>
              <option value="VIEWER">Viewer</option>
            </select>
          </label>
          {permissions ? (
            <p className="meta">
              <span className="badge">{permissions.role}</span>
              <span>Can edit: {permissions.canEdit ? "yes" : "no"}</span>
              <span>Can publish: {permissions.canPublish ? "yes" : "no"}</span>
            </p>
          ) : null}
        </section>

        <ScenarioPanel />

        <section className="panel" aria-label="Content list">
          <h2>Content</h2>
          <div className="toolbar">
            <label>
              Search
              <input
                type="search"
                placeholder="Search titles"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <label>
              Type
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="ALL">All types</option>
                <option value="VIDEO">Video</option>
                <option value="IMAGE">Image</option>
                <option value="ARTICLE">Article</option>
              </select>
            </label>
            <label>
              Publication status
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="ALL">All statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </label>
            <label>
              Visibility
              <select
                value={visibilityFilter}
                onChange={(event) => setVisibilityFilter(event.target.value)}
              >
                <option value="ALL">All visibility</option>
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
              </select>
            </label>
            <label>
              Processing status
              <select
                value={processingFilter}
                onChange={(event) => setProcessingFilter(event.target.value)}
              >
                <option value="ALL">All processing</option>
                <option value="READY">Ready</option>
                <option value="PROCESSING">Processing</option>
                <option value="FAILED">Failed</option>
              </select>
            </label>
          </div>

          {listQuery.loading && workspaceId ? (
            <p role="status">Loading content…</p>
          ) : null}
          {listQuery.error ? (
            <div className="error-panel" role="alert">
              <p>Could not load content. Please retry.</p>
              <button type="button" onClick={() => void listQuery.refetch()}>
                Retry
              </button>
            </div>
          ) : null}
          {!listQuery.loading && !listQuery.error && visibleItems.length === 0 && workspaceId ? (
            <p>No content matches your filters.</p>
          ) : null}

          <ul className="item-list">
            {visibleItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="item-row"
                  aria-label={`Open ${item.title}`}
                  onClick={() => {
                    setSelectedId(item.id);
                    setPublishError(null);
                    setSaveError(null);
                  }}
                >
                  <span>{item.title}</span>
                  <span className="meta">
                    <span className="badge">{item.type}</span>
                    <span className="badge">{item.publicationStatus}</span>
                    <span className="badge">{item.visibility}</span>
                    <span className="badge">{item.processingStatus}</span>
                    {unknownIds.has(item.id) ? <span className="badge">Outcome unknown</span> : null}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {selectedId ? (
          <section className="panel" aria-label="Content detail">
            <h2>Detail</h2>
            {detailQuery.loading ? <p role="status">Loading detail…</p> : null}
            {detailQuery.error ? (
              <div className="error-panel" role="alert">
                <p>Could not load this item. Please retry.</p>
                <button type="button" onClick={() => void detailQuery.refetch()}>
                  Retry
                </button>
              </div>
            ) : null}
            {selectedItem ? (
              <div className="stack">
                <p className="meta">
                  <span className="badge">{selectedItem.publicationStatus}</span>
                  <span className="badge">{selectedItem.processingStatus}</span>
                  <span className="badge">{selectedItem.visibility}</span>
                </p>
                {isUnknown ? (
                  <div className="warning-panel" role="alert">
                    <p>Outcome unknown. Check the status to see what the server confirmed.</p>
                    <button type="button" onClick={() => void handleCheckStatus()}>
                      Check status
                    </button>
                  </div>
                ) : null}
                {isProcessing ? (
                  <p className="warning-panel">
                    This item is still processing and cannot be published yet.
                  </p>
                ) : null}
                {publishError ? (
                  <div className="error-panel" role="alert">
                    <p>{publishError}</p>
                    <button type="button" onClick={() => setPublishError(null)}>
                      Dismiss
                    </button>
                  </div>
                ) : null}
                {saveError ? (
                  <div className="error-panel" role="alert">
                    <p>{saveError}</p>
                  </div>
                ) : null}

                <form onSubmit={(event) => void handleSave(event)} className="stack">
                  <label>
                    Title
                    <input
                      value={titleDraft}
                      disabled={!canEdit}
                      onChange={(event) => setTitleDraft(event.target.value)}
                    />
                  </label>
                  <label>
                    Visibility
                    <select
                      value={visibilityDraft}
                      disabled={!canEdit}
                      onChange={(event) =>
                        setVisibilityDraft(event.target.value as "PUBLIC" | "PRIVATE")
                      }
                    >
                      <option value="PUBLIC">Public</option>
                      <option value="PRIVATE">Private</option>
                    </select>
                  </label>
                  <button type="submit" className="primary" disabled={!canEdit || saving}>
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </form>

                <div className="toolbar">
                  <button
                    type="button"
                    className="primary"
                    disabled={!canPublish || publishing || selectedItem.publicationStatus === "PUBLISHED"}
                    onClick={() => void handlePublish()}
                  >
                    {publishing ? "Publishing…" : "Publish"}
                  </button>
                  <button
                    type="button"
                    disabled={!canUnpublish || unpublishing || selectedItem.publicationStatus !== "PUBLISHED"}
                    onClick={() => void handleUnpublish()}
                  >
                    {unpublishing ? "Unpublishing…" : "Unpublish"}
                  </button>
                  <button type="button" onClick={() => setSelectedId(null)}>
                    Back to list
                  </button>
                </div>
                {!permissions?.canPublish && permissions?.role === "EDITOR" ? (
                  <p>Editors can edit but cannot publish. Ask an Owner to publish.</p>
                ) : null}
                {permissions?.role === "VIEWER" ? <p>You have read only access in this workspace.</p> : null}
              </div>
            ) : !detailQuery.loading ? (
              <p>Select an item from the list.</p>
            ) : null}
          </section>
        ) : null}
      </div>
    </main>
  );
}
