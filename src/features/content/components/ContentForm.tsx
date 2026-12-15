import { SaveIcon } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { Visibility } from "@/features/content/types";

export function ContentForm({
  titleDraft,
  visibilityDraft,
  canEdit,
  saving,
  onTitleChange,
  onVisibilityChange,
  onSubmit,
}: {
  titleDraft: string;
  visibilityDraft: Visibility;
  canEdit: boolean;
  saving: boolean;
  onTitleChange: (title: string) => void;
  onVisibilityChange: (visibility: Visibility) => void;
  onSubmit: () => void;
}) {
  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <Label className="text-muted-foreground grid gap-1.5">
        <span className="eyebrow">Title</span>
        <Input
          className="font-medium"
          value={titleDraft}
          disabled={!canEdit}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </Label>
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Label className="text-muted-foreground grid gap-1.5">
          <span className="eyebrow">Visibility</span>
          <NativeSelect
            value={visibilityDraft}
            disabled={!canEdit}
            onChange={(event) => onVisibilityChange(event.target.value as Visibility)}
          >
            <option value="PUBLIC">Public</option>
            <option value="PRIVATE">Private</option>
          </NativeSelect>
        </Label>
        <Button type="submit" variant="secondary" className="h-10" disabled={!canEdit || saving}>
          <SaveIcon aria-hidden="true" />
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
