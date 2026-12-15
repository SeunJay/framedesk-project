import type { ReactNode } from "react";
import {
  ArrowLeftIcon,
  CircleAlertIcon,
  CircleHelpIcon,
  EyeOffIcon,
  InfoIcon,
  LoaderIcon,
  MousePointerClickIcon,
  SendIcon,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { ContentForm } from "@/features/content/components/ContentForm";
import {
  ContentTypeIcon,
  contentTypeLabel,
  formatUpdatedAt,
} from "@/features/content/components/ContentTypeIcon";
import { StatusBadge } from "@/features/content/components/StatusBadge";
import { VisibilityBadge } from "@/features/content/components/VisibilityBadge";
import type { ContentItem, Visibility } from "@/features/content/types";

function StatusCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <dt className="eyebrow text-muted-foreground">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground bg-surface-sunken/70 flex items-start gap-2 rounded-lg px-3 py-2 text-sm">
      <InfoIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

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
    <Card aria-label="Content detail" className="min-w-0">
      <CardHeader className="flex-row items-center gap-3 space-y-0 pb-4">
        {item ? <ContentTypeIcon type={item.type} /> : null}
        <div className="grid min-w-0 gap-1">
          <CardTitle>Detail</CardTitle>
          <CardDescription className="truncate">
            {item
              ? `${contentTypeLabel(item.type)} · Updated ${formatUpdatedAt(item.updatedAt)}`
              : "Review, edit and publish one item"}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-4">
        {loading ? (
          <div className="grid gap-3">
            <p role="status" className="sr-only">
              Loading detail…
            </p>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-2/3" />
          </div>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <CircleAlertIcon aria-hidden="true" className="size-4" />
            <AlertTitle>Could not load this item</AlertTitle>
            <AlertDescription className="mt-1 flex flex-wrap items-center gap-3">
              <span>Could not load this item. Please retry.</span>
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {!hasSelection ? (
          <EmptyState
            icon={<MousePointerClickIcon />}
            title="Select an item from the list."
            description="Its status, title and visibility show here, ready to edit and publish."
            className="py-14"
          />
        ) : null}

        {item ? (
          <div className="animate-in fade-in-0 slide-in-from-bottom-1 grid gap-5 duration-300">
            <dl className="bg-surface-sunken/70 border-border/60 m-0 grid grid-cols-3 gap-3 rounded-xl border p-3">
              <StatusCell label="Publication">
                <StatusBadge kind="publication" value={item.publicationStatus} />
              </StatusCell>
              <StatusCell label="Processing">
                <StatusBadge kind="processing" value={item.processingStatus} />
              </StatusCell>
              <StatusCell label="Visibility">
                <VisibilityBadge value={item.visibility} />
              </StatusCell>
            </dl>

            {isUnknown ? (
              <Alert variant="warning">
                <CircleHelpIcon aria-hidden="true" className="size-4" />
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
                <LoaderIcon aria-hidden="true" className="size-4" />
                <AlertDescription>
                  This item is still processing and cannot be published yet.
                </AlertDescription>
              </Alert>
            ) : null}

            {publishError && !isUnknown ? (
              <Alert variant="destructive">
                <CircleAlertIcon aria-hidden="true" className="size-4" />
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
                <CircleAlertIcon aria-hidden="true" className="size-4" />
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

            {showEditorHint ? (
              <Hint>Editors can edit but cannot publish. Ask an Owner to publish.</Hint>
            ) : null}
            {showViewerHint ? <Hint>You have read only access in this workspace.</Hint> : null}

            <div className="border-border/70 -mx-6 flex flex-wrap items-center gap-2 border-t px-6 pt-4">
              <Button type="button" variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeftIcon aria-hidden="true" />
                Back to list
              </Button>
              <div className="ml-auto flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={!canUnpublish || unpublishing || item.publicationStatus !== "PUBLISHED"}
                  onClick={onUnpublish}
                >
                  <EyeOffIcon aria-hidden="true" />
                  {unpublishing ? "Unpublishing…" : "Unpublish"}
                </Button>
                <Button
                  type="button"
                  disabled={!canPublish || publishing || item.publicationStatus === "PUBLISHED"}
                  onClick={onPublish}
                >
                  <SendIcon aria-hidden="true" />
                  {publishing ? "Publishing…" : "Publish"}
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
