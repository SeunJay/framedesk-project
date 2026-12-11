import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { Skeleton } from "@/shared/ui/skeleton";

describe("Skeleton", () => {
  it("is hidden from assistive technology so it is not read as content", () => {
    // covers: AC-7
    const { container } = render(<Skeleton className="h-12 w-full" />);

    const skeleton = container.firstElementChild;
    expect(skeleton).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps the caller className for sizing", () => {
    const { container } = render(<Skeleton className="h-12 w-full" />);

    expect(container.firstElementChild).toHaveClass("h-12", "w-full");
  });
});
