import { CheckIcon, XIcon } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import { Label } from "@/shared/ui/label";
import { NativeSelect } from "@/shared/ui/native-select";
import type { Permissions, Role } from "@/features/permissions/types";

function PermissionChip({ allowed, label }: { allowed: boolean; label: string }) {
  const Icon = allowed ? CheckIcon : XIcon;
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap",
        allowed
          ? "border-success/30 bg-success-soft text-success"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      <Icon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      {`${label}: ${allowed ? "yes" : "no"}`}
    </span>
  );
}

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
    <div className="flex flex-wrap items-end gap-x-3 gap-y-2">
      <Label className="text-muted-foreground grid gap-1.5">
        <span className="eyebrow">Role</span>
        <NativeSelect
          aria-label="Role"
          className="h-9 font-medium md:min-w-32"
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
        <div
          role="group"
          aria-label="Your permissions"
          className="flex flex-wrap items-center gap-1.5 pb-1"
        >
          <PermissionChip allowed={permissions.canEdit} label="Can edit" />
          <PermissionChip allowed={permissions.canPublish} label="Can publish" />
        </div>
      ) : null}
    </div>
  );
}
