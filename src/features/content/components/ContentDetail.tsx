import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { ContentForm } from "@/features/content/components/ContentForm";
import { StatusBadge } from "@/features/content/components/StatusBadge";
import { VisibilityBadge } from "@/features/content/components/VisibilityBadge";
import type { ContentItem, Visibility } from "@/features/content/types";

export function ContentDetail({
  hasSelection,
  loading,
  error,
  item,
  isUnknown,
  isProcessing,
  publishError,
  saveError,
  titleDraft,
  visibilityDraft,
  canEdit,
  canPublish,
  canUnpublish,
  saving,
  publishing,
  unpublishing,
  showEditorHint,
  showViewerHint,
  onRetry,
  onCheckStatus,
  onDismissPublishError,
  onTitleChange,
  onVisibilityChange,
  onSave,
  onPublish,
  onUnpublish,
  onBack,
}: {
  hasSelection: boolean;
  loading: boolean;
  error: unknown;
  item: ContentItem | null;
  isUnknown: boolean;
  isProcessing: boolean;
  publishError: string | null;
  saveError: string | null;
  titleDraft: string;
  visibilityDraft: Visibility;
  canEdit: boolean;
  canPublish: boolean;
  canUnpublish: boolean;
  saving: boolean;
  publishing: boolean;
  unpublishing: boolean;
  showEditorHint: boolean;
  showViewerHint: boolean;
  onRetry: () => void;
  onCheckStatus: () => void;
  onDismissPublishError: () => void;
  onTitleChange: (title: string) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onSave: () => void;
  onPublish: () => void;
  onUnpublish: () => void;
  onBack: () => void;
}) {
  return (
    <Card aria-label="Content detail">
      <CardHeader>
        <CardTitle>Detail</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        {loading ? (
          <div className="grid gap-3">
            <p role="status" className="sr-only">
              Loading detail…
            </p>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load this item</AlertTitle>
            <AlertDescription className="mt-1 flex flex-wrap items-center gap-3">
              <span>Could not load this item. Please retry.</span>
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {!hasSelection ? <EmptyState title="Select an item from the list." /> : null}

        {item ? (
          <div className="grid gap-4">
            <p className="flex flex-wrap items-center gap-1.5">
              <StatusBadge kind="publication" value={item.publicationStatus} />
              <StatusBadge kind="processing" value={item.processingStatus} />
              <VisibilityBadge value={item.visibility} />
            </p>

            {isUnknown ? (
              <Alert variant="warning">
                <AlertTitle>Outcome unknown</AlertTitle>
                <AlertDescription className="mt-1 flex flex-wrap items-center gap-3">
                  <span>Outcome unknown. Check the status to see what the server confirmed.</span>
                  <Button type="button" variant="outline" size="sm" onClick={onCheckStatus}>
                    Check status
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}

            {isProcessing ? (
              <Alert variant="warning">
                <AlertDescription>
                  This item is still processing and cannot be published yet.
                </AlertDescription>
              </Alert>
            ) : null}

            {publishError && !isUnknown ? (
              <Alert variant="destructive">
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  <span>{publishError}</span>
                  <Button type="button" variant="outline" size="sm" onClick={onDismissPublishError}>
                    Dismiss
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}

            {saveError ? (
              <Alert variant="destructive">
                <AlertDescription className="flex flex-wrap items-center gap-3">
                  <span>{saveError}</span>
                  <Button type="button" variant="outline" size="sm" onClick={onSave}>
                    Retry save
                  </Button>
                </AlertDescription>
              </Alert>
            ) : null}

            <ContentForm
              titleDraft={titleDraft}
              visibilityDraft={visibilityDraft}
              canEdit={canEdit}
              saving={saving}
              onTitleChange={onTitleChange}
              onVisibilityChange={onVisibilityChange}
              onSubmit={onSave}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={!canPublish || publishing || item.publicationStatus === "PUBLISHED"}
                onClick={onPublish}
              >
                {publishing ? "Publishing…" : "Publish"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!canUnpublish || unpublishing || item.publicationStatus !== "PUBLISHED"}
                onClick={onUnpublish}
              >
                {unpublishing ? "Unpublishing…" : "Unpublish"}
              </Button>
              <Button type="button" variant="ghost" onClick={onBack}>
                Back to list
              </Button>
            </div>

            {showEditorHint ? (
              <p className="text-muted-foreground text-sm">
                Editors can edit but cannot publish. Ask an Owner to publish.
              </p>
            ) : null}
            {showViewerHint ? (
              <p className="text-muted-foreground text-sm">
                You have read only access in this workspace.
              </p>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
