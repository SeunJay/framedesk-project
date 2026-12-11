import { Badge } from "@/shared/ui/badge";
import type { ProcessingStatus, PublicationStatus } from "@/features/content/types";

const publicationVariants: Record<PublicationStatus, "neutral" | "success" | "outline"> = {
  DRAFT: "neutral",
  PUBLISHED: "success",
  ARCHIVED: "outline",
};

const processingVariants: Record<ProcessingStatus, "success" | "warning" | "danger"> = {
  READY: "success",
  PROCESSING: "warning",
  FAILED: "danger",
};

export function StatusBadge({
  kind,
  value,
}: {
  kind: "publication" | "processing";
  value: PublicationStatus | ProcessingStatus;
}) {
  const variant =
    kind === "publication"
      ? publicationVariants[value as PublicationStatus]
      : processingVariants[value as ProcessingStatus];
  return <Badge variant={variant}>{value}</Badge>;
}
