import { Badge } from "@/shared/ui/badge";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { Workspace } from "@/features/workspaces/types";
import type { Permissions } from "@/features/permissions/types";

export function WorkspaceSwitcher({
  workspaces,
  workspaceId,
  onWorkspaceChange,
  role,
  onRoleChange,
  permissions,
}: {
  workspaces: Workspace[];
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
  role: string;
  onRoleChange: (role: "OWNER" | "EDITOR" | "VIEWER") => void;
  permissions: Permissions | undefined;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Label className="grid gap-2">
        Workspace
        <NativeSelect
          aria-label="Workspace"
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

      <Label className="grid gap-2">
        Role
        <NativeSelect
          aria-label="Role"
          value={role}
          onChange={(event) => onRoleChange(event.target.value as "OWNER" | "EDITOR" | "VIEWER")}
        >
          <option value="OWNER">Owner</option>
          <option value="EDITOR">Editor</option>
          <option value="VIEWER">Viewer</option>
        </NativeSelect>
      </Label>

      {permissions ? (
        <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm sm:col-span-2">
          <Badge variant="neutral">{permissions.role}</Badge>
          <span>Can edit: {permissions.canEdit ? "yes" : "no"}</span>
          <span>Can publish: {permissions.canPublish ? "yes" : "no"}</span>
        </p>
      ) : null}
    </div>
  );
}
