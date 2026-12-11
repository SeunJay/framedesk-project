import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApolloProvider } from "@apollo/client/react";
import { createClient } from "@/shared/graphql/client";
import { defaultScenario, scenarioStore } from "@/shared/scenario/store";
import { ScenarioProvider } from "@/app/providers/ScenarioProvider";
import App from "@/app/App";

function renderApp() {
  const testClient = createClient();
  return render(
    <ApolloProvider client={testClient}>
      <ScenarioProvider>
        <App />
      </ScenarioProvider>
    </ApolloProvider>,
  );
}

describe("workspace switch and content list", () => {
  beforeEach(() => {
    scenarioStore.set({ ...defaultScenario });
  });

  it("clears the old list at once on switch and resets search and filters", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    const search = screen.getByPlaceholderText("Search titles");
    await user.type(search, "trailer");
    expect(screen.getByText("Trailer Cut v2")).toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Type"), "VIDEO");
    expect(screen.getByText("Trailer Cut v2")).toBeInTheDocument();

    scenarioStore.set({ slowListMs: 1500 });
    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-beta");

    expect(screen.queryByText("Trailer Cut v2")).not.toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
    expect(screen.queryByText("No content matches your filters.")).not.toBeInTheDocument();
    expect(screen.queryByText("This workspace has no content yet.")).not.toBeInTheDocument();
    expect((screen.getByPlaceholderText("Search titles") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Type") as HTMLSelectElement).value).toBe("ALL");

    expect(
      await screen.findByText("Beta Launch Teaser", {}, { timeout: 4000 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Product Shot Pack")).toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
  });

  it("clears the open detail item when the workspace changes", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole("button", { name: "Open Trailer Cut v2" }));
    await screen.findByText(/still processing/i);

    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-beta");

    expect(await screen.findByText("Select an item from the list.")).toBeInTheDocument();
    expect(screen.queryByText(/still processing/i)).not.toBeInTheDocument();
  });

  it("narrows the list by search text without regard to case", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    await user.type(screen.getByPlaceholderText("Search titles"), "PHOTO");

    expect(screen.getByText("Behind the Scenes Photo Set")).toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
    expect(screen.queryByText("Trailer Cut v2")).not.toBeInTheDocument();
  });

  it.each([
    ["Type", "VIDEO", "Trailer Cut v2", "Behind the Scenes Photo Set"],
    ["Publication status", "ARCHIVED", "Interview Transcript", "Launch Announcement Reel"],
    ["Visibility", "PRIVATE", "Interview Transcript", "Trailer Cut v2"],
    ["Processing status", "FAILED", "Interview Transcript", "Launch Announcement Reel"],
  ])("narrows the list by %s filter", async (label, value, shown, hidden) => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    await user.selectOptions(screen.getByLabelText(label), value);

    expect(screen.getByText(shown)).toBeInTheDocument();
    expect(screen.queryByText(hidden)).not.toBeInTheDocument();
  });

  it("offers a clear action when filters match nothing and restores the list", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    await user.type(screen.getByPlaceholderText("Search titles"), "nothing matches this");

    expect(await screen.findByText("No content matches your filters.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));

    await waitFor(() => {
      expect(screen.getByText("Launch Announcement Reel")).toBeInTheDocument();
    });
    expect((screen.getByPlaceholderText("Search titles") as HTMLInputElement).value).toBe("");
  });

  it("still shows the list to a viewer who can view but cannot edit", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    await user.selectOptions(screen.getByLabelText("Role"), "VIEWER");

    expect(await screen.findByText(/can edit: no/i)).toBeInTheDocument();
    expect(screen.getByText("Launch Announcement Reel")).toBeInTheDocument();
    expect(screen.getByText("Trailer Cut v2")).toBeInTheDocument();
  });
});
