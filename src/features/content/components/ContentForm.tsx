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
      <Label className="grid gap-2">
        Title
        <Input
          value={titleDraft}
          disabled={!canEdit}
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </Label>
      <Label className="grid gap-2">
        Visibility
        <NativeSelect
          value={visibilityDraft}
          disabled={!canEdit}
          onChange={(event) => onVisibilityChange(event.target.value as Visibility)}
        >
          <option value="PUBLIC">Public</option>
          <option value="PRIVATE">Private</option>
        </NativeSelect>
      </Label>
      <Button type="submit" disabled={!canEdit || saving}>
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
