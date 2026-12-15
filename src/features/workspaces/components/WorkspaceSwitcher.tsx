import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { Workspace } from "@/features/workspaces/types";

export function WorkspaceSwitcher({
  workspaces,
  workspaceId,
  onWorkspaceChange,
}: {
  workspaces: Workspace[];
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
}) {
  return (
    <Label className="text-muted-foreground grid gap-1.5">
      <span className="eyebrow">Workspace</span>
      <NativeSelect
        aria-label="Workspace"
        className="h-9 font-medium md:min-w-44"
        disabled={workspaces.length === 0}
        value={workspaceId}
        onChange={(event) => onWorkspaceChange(event.target.value)}
      >
        {workspaces.map((workspace) => (
          <option key={workspace.id} value={workspace.id}>
            {workspace.name}
          </option>
        ))}
      </NativeSelect>
    </Label>
  );
}
