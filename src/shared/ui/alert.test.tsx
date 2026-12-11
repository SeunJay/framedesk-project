import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";

describe("Alert", () => {
  it("announces itself as an alert with its title and description", () => {
    render(
      <Alert>
        <AlertTitle>Could not load content</AlertTitle>
        <AlertDescription>Please retry.</AlertDescription>
      </Alert>,
    );

    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Could not load content");
    expect(alert).toHaveTextContent("Please retry.");
  });

  it("uses the default surface when no variant is given", () => {
    render(<Alert>Heads up</Alert>);

    expect(screen.getByRole("alert")).toHaveClass("bg-card");
  });

  it("uses the warning surface for the warning variant", () => {
    // covers: AC-7
    render(<Alert variant="warning">Still processing</Alert>);

    expect(screen.getByRole("alert")).toHaveClass("bg-warning-soft");
  });

  it("uses the destructive surface for the destructive variant", () => {
    // covers: AC-7
    render(<Alert variant="destructive">Could not publish</Alert>);

    expect(screen.getByRole("alert")).toHaveClass("bg-danger-soft");
  });
});
