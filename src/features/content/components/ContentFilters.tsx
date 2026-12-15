import { SearchIcon } from "lucide-react";

import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { ContentFilters as Filters } from "@/features/content/types";

const selectLabelClass = "text-muted-foreground grid min-w-0 gap-1.5";

export function ContentFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  return (
    <div className="grid gap-3">
      <Label className="relative block">
        <span className="sr-only">Search</span>
        <SearchIcon
          aria-hidden="true"
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
        />
        <Input
          type="search"
          placeholder="Search titles"
          className="pl-9"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </Label>
      <div className="grid grid-cols-2 gap-3">
        <Label className={selectLabelClass}>
          <span className="eyebrow">Type</span>
          <NativeSelect
            value={filters.type}
            onChange={(event) => onChange({ ...filters, type: event.target.value })}
          >
            <option value="ALL">All types</option>
            <option value="VIDEO">Video</option>
            <option value="IMAGE">Image</option>
            <option value="ARTICLE">Article</option>
          </NativeSelect>
        </Label>
        <Label className={selectLabelClass}>
          <span className="eyebrow">Publication status</span>
          <NativeSelect
            value={filters.publicationStatus}
            onChange={(event) => onChange({ ...filters, publicationStatus: event.target.value })}
          >
            <option value="ALL">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </NativeSelect>
        </Label>
        <Label className={selectLabelClass}>
          <span className="eyebrow">Visibility</span>
          <NativeSelect
            value={filters.visibility}
            onChange={(event) => onChange({ ...filters, visibility: event.target.value })}
          >
            <option value="ALL">All visibility</option>
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private</option>
          </NativeSelect>
        </Label>
        <Label className={selectLabelClass}>
          <span className="eyebrow">Processing status</span>
          <NativeSelect
            value={filters.processingStatus}
            onChange={(event) => onChange({ ...filters, processingStatus: event.target.value })}
          >
            <option value="ALL">All processing</option>
            <option value="READY">Ready</option>
            <option value="PROCESSING">Processing</option>
            <option value="FAILED">Failed</option>
          </NativeSelect>
        </Label>
      </div>
    </div>
  );
}
