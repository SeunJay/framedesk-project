import { Badge } from "@/shared/ui/badge";
import type { Visibility } from "@/features/content/types";

export function VisibilityBadge({ value }: { value: Visibility }) {
  return <Badge variant={value === "PUBLIC" ? "info" : "neutral"}>{value}</Badge>;
}
