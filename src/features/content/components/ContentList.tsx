import { ChevronRightIcon, InboxIcon, RotateCcwIcon, SearchXIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { ContentFilters } from "@/features/content/components/ContentFilters";
import {
  ContentTypeIcon,
  contentTypeLabel,
  formatUpdatedAt,
} from "@/features/content/components/ContentTypeIcon";
import { StatusBadge } from "@/features/content/components/StatusBadge";
import { VisibilityBadge } from "@/features/content/components/VisibilityBadge";
import type { ContentFilters as Filters, ContentItem } from "@/features/content/types";

function countLabel(shown: number, total: number | undefined, filtered: boolean): string {
  const noun = (n: number) => (n === 1 ? "item" : "items");
  if (filtered && total !== undefined && total !== shown)
    return `${shown} of ${total} ${noun(total)}`;
  return `${shown} ${noun(shown)}`;
}

export function ContentList({
  items,
  loading,
  error,
  hasWorkspace,
  filters,
  onFiltersChange,
  unknownIds,
  onRetry,
  onSelect,
  selectedId = null,
  hasActiveFilters = false,
  totalCount,
  onClearFilters,
}: {
  items: ContentItem[];
  loading: boolean;
  error: unknown;
  hasWorkspace: boolean;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  unknownIds: Set<string>;
  onRetry: () => void;
  onSelect: (id: string) => void;
  selectedId?: string | null;
  hasActiveFilters?: boolean;
  totalCount?: number;
  onClearFilters?: () => void;
}) {
  const isFilteredEmpty =
    !loading && !error && items.length === 0 && hasWorkspace && hasActiveFilters;
  const isEmptyWorkspace =
    !loading && !error && items.length === 0 && hasWorkspace && !hasActiveFilters;
  const showCount = hasWorkspace && !loading && !error;

  return (
    <Card aria-label="Content list" className="min-w-0">
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 pb-4">
        <div className="grid gap-1">
          <CardTitle>Content</CardTitle>
          <CardDescription>
            {showCount ? countLabel(items.length, totalCount, hasActiveFilters) : "Library"}
          </CardDescription>
        </div>
        {hasActiveFilters && onClearFilters ? (
          <Button type="button" variant="ghost" size="sm" onClick={onClearFilters}>
            <RotateCcwIcon aria-hidden="true" />
            Reset
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="grid gap-4">
        <ContentFilters filters={filters} onChange={onFiltersChange} />

        <div className="border-border/70 -mx-6 border-t" />

        {loading && hasWorkspace ? (
          <div className="grid gap-2" aria-label="Loading content">
            <p role="status" className="sr-only">
              Loading content…
            </p>
            {[0, 1, 2].map((index) => (
              <div key={index} className="flex items-center gap-3 p-3">
                <Skeleton className="size-10 shrink-0 rounded-xl" />
                <div className="grid flex-1 gap-2">
                  <Skeleton className="h-4 w-3/5" />
                  <Skeleton className="h-3 w-2/5" />
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load content</AlertTitle>
            <AlertDescription className="mt-1 flex flex-wrap items-center gap-3">
              <span>Could not load content. Please retry.</span>
              <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {isFilteredEmpty ? (
          <EmptyState
            icon={<SearchXIcon />}
            title="No content matches your filters."
            description="Try clearing the search or choosing a different filter."
            action={
              onClearFilters ? (
                <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
                  Clear filters
                </Button>
              ) : null
            }
          />
        ) : null}

        {isEmptyWorkspace ? (
          <EmptyState
            icon={<InboxIcon />}
            title="This workspace has no content yet."
            description={
              totalCount === 0 && !hasActiveFilters
                ? "Items for this workspace will appear here once they are added."
                : "Try clearing the search or choosing a different filter."
            }
            action={
              hasActiveFilters && onClearFilters ? (
                <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button type="button" variant="outline" size="sm" onClick={onRetry}>
                  Retry
                </Button>
              )
            }
          />
        ) : null}

        {items.length > 0 ? (
          <ul className="-mx-2 grid list-none gap-1 p-0">
            {items.map((item) => {
              const selected = item.id === selectedId;
              return (
                <li key={item.id} className="animate-in fade-in-0 duration-300">
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={`Open ${item.title}`}
                    aria-current={selected ? "true" : undefined}
                    onClick={() => onSelect(item.id)}
                    className="group hover:bg-accent/50 aria-[current=true]:border-primary/40 aria-[current=true]:bg-accent/70 h-auto w-full items-center justify-start gap-3 rounded-xl border border-transparent p-3 text-left font-normal whitespace-normal active:translate-y-0 [&_svg]:size-[1.125rem]"
                  >
                    <ContentTypeIcon type={item.type} />
                    <span className="grid min-w-0 flex-1 gap-1.5">
                      <span className="text-card-foreground truncate text-sm font-medium">
                        {item.title}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {`${contentTypeLabel(item.type)} · Updated ${formatUpdatedAt(item.updatedAt)}`}
                      </span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge kind="publication" value={item.publicationStatus} />
                        <VisibilityBadge value={item.visibility} />
                        <StatusBadge kind="processing" value={item.processingStatus} />
                        {unknownIds.has(item.id) ? (
                          <Badge variant="warning">Outcome unknown</Badge>
                        ) : null}
                      </span>
                    </span>
                    <ChevronRightIcon
                      aria-hidden="true"
                      className="text-muted-foreground/50 group-hover:text-primary group-aria-[current=true]:text-primary shrink-0 transition-transform group-hover:translate-x-0.5"
                    />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </CardContent>
    </Card>
  );
}
