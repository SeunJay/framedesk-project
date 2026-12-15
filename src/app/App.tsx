import { useState } from "react";
import { useApolloClient } from "@apollo/client/react";

import { AppShell } from "@/app/components/AppShell";
import { WorkspaceSwitcher } from "@/features/workspaces";
import { useWorkspaces } from "@/features/workspaces";
import { GET_PERMISSIONS, RoleSwitcher, usePermissions } from "@/features/permissions";
import { GET_CONTENT_ITEM, GET_WORKSPACE_CONTENT } from "@/features/content/api/operations";
import { ContentDetail, ContentList } from "@/features/content";
import { useContentDetail } from "@/features/content/hooks/useContentDetail";
import { useContentList } from "@/features/content/hooks/useContentList";
import { useContentMutations } from "@/features/content/hooks/useContentMutations";
import { ScenarioPanel } from "@/features/scenarios";
import { scenarioStore } from "@/shared/scenario/store";
import type { Role } from "@/features/permissions/types";

export default function App() {
  const client = useApolloClient();
  const { workspaces, workspaceId, setWorkspaceId } = useWorkspaces();
  const { permissions, refetch: refetchPermissions, changeRole } = usePermissions(workspaceId);

  const list = useContentList(workspaceId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const detail = useContentDetail(selectedId, workspaceId);

  const mutations = useContentMutations({
    workspaceId,
    selectedId,
    onPermissionRefetch: () => void refetchPermissions(),
    onDetailRefetch: () => detail.refetch(),
  });

  function selectItem(id: string) {
    setSelectedId(id);
    mutations.clearMessages();
  }

  function switchWorkspace(nextId: string) {
    setWorkspaceId(nextId);
    setSelectedId(null);
    mutations.clearInterruptions();
    void client
      .query({
        query: GET_PERMISSIONS,
        variables: { workspaceId: nextId },
        fetchPolicy: "network-only",
      })
      .catch(() => undefined);
    void client
      .query({
        query: GET_WORKSPACE_CONTENT,
        variables: { workspaceId: nextId },
        fetchPolicy: "network-only",
      })
      .catch(() => undefined);
  }

  async function handleScenarioChange() {
    const scenario = scenarioStore.get();
    if (scenario.slowListMs > 0) return;
    void list.refetch();
    if (selectedId) {
      void client
        .query({
          query: GET_CONTENT_ITEM,
          variables: { id: selectedId },
          fetchPolicy: "network-only",
        })
        .catch(() => undefined);
    }
  }

  async function handleRoleChange(nextRole: Role) {
    await changeRole(nextRole);
  }

  const selectedItem = detail.selectedItem;
  const isUnknown = selectedItem ? mutations.isUnknown(selectedItem.id) : false;
  const isProcessing = selectedItem?.processingStatus === "PROCESSING";
  const canEdit = Boolean(permissions?.canEdit) && !isUnknown;
  const canPublish = Boolean(permissions?.canPublish) && !isProcessing && !isUnknown;
  const canUnpublish = Boolean(permissions?.canUnpublish) && !isUnknown;

  const workspaceName = workspaces.find((workspace) => workspace.id === workspaceId)?.name;

  return (
    <AppShell
      header={
        <nav aria-label="Workspace controls" className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <WorkspaceSwitcher
            workspaces={workspaces}
            workspaceId={workspaceId}
            onWorkspaceChange={switchWorkspace}
          />
          <RoleSwitcher
            role={permissions?.role ?? "VIEWER"}
            onRoleChange={(role) => void handleRoleChange(role)}
            permissions={permissions}
          />
        </nav>
      }
    >
      <div className="grid gap-6">
        <section aria-labelledby="workspace-heading" className="grid gap-1">
          <p className="eyebrow text-primary">Workspace</p>
          <h2
            id="workspace-heading"
            className="text-card-foreground text-2xl font-semibold tracking-tight text-balance sm:text-3xl"
          >
            {workspaceName ?? "Loading workspace…"}
          </h2>
          <p className="text-muted-foreground text-sm">
            Pick an item to review its status, edit it and publish it.
          </p>
        </section>

        <ScenarioPanel onScenarioChange={() => void handleScenarioChange()} />

        <div className="grid min-w-0 items-start gap-6 md:grid-cols-2 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <ContentList
            items={list.items}
            loading={list.loading}
            error={list.error}
            hasWorkspace={Boolean(workspaceId)}
            filters={list.filters}
            onFiltersChange={list.setFilters}
            unknownIds={mutations.unknownIds}
            hasActiveFilters={list.hasActiveFilters}
            totalCount={list.totalCount}
            onClearFilters={list.resetFilters}
            onRetry={() => void list.refetch()}
            onSelect={selectItem}
            selectedId={selectedId}
          />

          <div className="min-w-0 md:sticky md:top-24">
            <ContentDetail
              hasSelection={Boolean(selectedId)}
              loading={detail.loading}
              error={detail.error}
              item={selectedItem}
              isUnknown={isUnknown}
              isProcessing={isProcessing}
              publishError={mutations.publishError}
              saveError={mutations.saveError}
              titleDraft={detail.titleDraft}
              visibilityDraft={detail.visibilityDraft}
              canEdit={canEdit}
              canPublish={canPublish}
              canUnpublish={canUnpublish}
              saving={mutations.saving}
              publishing={mutations.publishing}
              unpublishing={mutations.unpublishing}
              showEditorHint={!permissions?.canPublish && permissions?.role === "EDITOR"}
              showViewerHint={permissions?.role === "VIEWER"}
              onRetry={() => void detail.refetch()}
              onCheckStatus={() => {
                if (selectedItem) void mutations.checkStatus(selectedItem.id);
              }}
              onDismissPublishError={() => mutations.setPublishError(null)}
              onTitleChange={detail.setTitleDraft}
              onVisibilityChange={detail.setVisibilityDraft}
              onSave={() => {
                if (selectedItem) {
                  void mutations.save(selectedItem.id, detail.titleDraft, detail.visibilityDraft);
                }
              }}
              onPublish={() => {
                if (selectedItem) void mutations.publish(selectedItem.id);
              }}
              onUnpublish={() => {
                if (selectedItem) void mutations.unpublish(selectedItem.id);
              }}
              onBack={() => setSelectedId(null)}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
