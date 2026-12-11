import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { Skeleton } from "@/shared/ui/skeleton";
import { ContentFilters } from "@/features/content/components/ContentFilters";
import { StatusBadge } from "@/features/content/components/StatusBadge";
import { VisibilityBadge } from "@/features/content/components/VisibilityBadge";
import type { ContentFilters as Filters, ContentItem } from "@/features/content/types";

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
  hasActiveFilters?: boolean;
  totalCount?: number;
  onClearFilters?: () => void;
}) {
  const isFilteredEmpty =
    !loading && !error && items.length === 0 && hasWorkspace && hasActiveFilters;
  const isEmptyWorkspace =
    !loading && !error && items.length === 0 && hasWorkspace && !hasActiveFilters;

  return (
    <Card aria-label="Content list">
      <CardHeader>
        <CardTitle>Content</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ContentFilters filters={filters} onChange={onFiltersChange} />

        {loading && hasWorkspace ? (
          <div className="grid gap-2" aria-label="Loading content">
            <p role="status" className="sr-only">
              Loading content…
            </p>
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-12 w-full" />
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

        <ul className="grid list-none gap-2 p-0">
          {items.map((item) => (
            <li key={item.id}>
              <Button
                type="button"
                variant="outline"
                aria-label={`Open ${item.title}`}
                onClick={() => onSelect(item.id)}
                className="h-auto w-full flex-wrap justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="min-w-0 truncate font-medium">{item.title}</span>
                <span className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="neutral">{item.type}</Badge>
                  <StatusBadge kind="publication" value={item.publicationStatus} />
                  <VisibilityBadge value={item.visibility} />
                  <StatusBadge kind="processing" value={item.processingStatus} />
                  {unknownIds.has(item.id) ? (
                    <Badge variant="warning">Outcome unknown</Badge>
                  ) : null}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
