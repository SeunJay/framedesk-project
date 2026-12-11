import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { ContentFilters as Filters } from "@/features/content/types";

export function ContentFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <Label className="grid gap-2">
        Search
        <Input
          type="search"
          placeholder="Search titles"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
        />
      </Label>
      <Label className="grid gap-2">
        Type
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
      <Label className="grid gap-2">
        Publication status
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
      <Label className="grid gap-2">
        Visibility
        <NativeSelect
          value={filters.visibility}
          onChange={(event) => onChange({ ...filters, visibility: event.target.value })}
        >
          <option value="ALL">All visibility</option>
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
        </NativeSelect>
      </Label>
      <Label className="grid gap-2">
        Processing status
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
  );
}
