import { FileTextIcon, FilmIcon, ImageIcon } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import type { ContentItem } from "@/features/content/types";

type ContentType = ContentItem["type"];

const typeMeta: Record<ContentType, { label: string; Icon: typeof FilmIcon; tone: string }> = {
  VIDEO: { label: "Video", Icon: FilmIcon, tone: "bg-accent text-accent-foreground" },
  IMAGE: { label: "Image", Icon: ImageIcon, tone: "bg-info-soft text-info" },
  ARTICLE: { label: "Article", Icon: FileTextIcon, tone: "bg-success-soft text-success" },
};

export function contentTypeLabel(type: ContentType): string {
  return typeMeta[type]?.label ?? type;
}

const dateFormat = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** Formats the server `updatedAt` value for display; falls back to the raw value. */
export function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

export function ContentTypeIcon({ type, className }: { type: ContentType; className?: string }) {
  const meta = typeMeta[type] ?? typeMeta.ARTICLE;
  const { Icon } = meta;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-[1.125rem]",
        meta.tone,
        className,
      )}
    >
      <Icon />
    </span>
  );
}
