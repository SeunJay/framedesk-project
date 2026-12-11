import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";

describe("Card", () => {
  it("groups a title, content and footer inside one labelled region", () => {
    render(
      <Card aria-label="Content list">
        <CardHeader>
          <CardTitle>Content</CardTitle>
        </CardHeader>
        <CardContent>Rows</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );

    const card = screen.getByLabelText("Content list");
    expect(card).toHaveTextContent("Content");
    expect(card).toHaveTextContent("Rows");
    expect(card).toHaveTextContent("Footer");
  });

  it("keeps a caller className alongside the card surface", () => {
    render(<Card className="mt-4">Body</Card>);

    expect(screen.getByText("Body")).toHaveClass("mt-4", "bg-card");
  });
});
