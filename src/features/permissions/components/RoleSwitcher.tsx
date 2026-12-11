import { Badge } from "@/shared/ui/badge";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { Permissions, Role } from "@/features/permissions/types";

export function RoleSwitcher({
  role,
  onRoleChange,
  permissions,
}: {
  role: Role;
  onRoleChange: (role: Role) => void;
  permissions: Permissions | undefined;
}) {
  return (
    <div className="grid gap-2">
      <Label className="grid gap-2">
        Role
        <NativeSelect
          aria-label="Role"
          disabled={!permissions}
          value={role}
          onChange={(event) => onRoleChange(event.target.value as Role)}
        >
          <option value="OWNER">Owner</option>
          <option value="EDITOR">Editor</option>
          <option value="VIEWER">Viewer</option>
        </NativeSelect>
      </Label>
      {permissions ? (
        <p className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <Badge variant="neutral">{permissions.role}</Badge>
          <span>Can edit: {permissions.canEdit ? "yes" : "no"}</span>
          <span>Can publish: {permissions.canPublish ? "yes" : "no"}</span>
        </p>
      ) : null}
    </div>
  );
}
