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
    <Label className="grid gap-2">
      Workspace
      <NativeSelect
        aria-label="Workspace"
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
