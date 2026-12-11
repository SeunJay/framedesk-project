import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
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

describe("FrameDesk scaffold", () => {
  beforeEach(() => {
    scenarioStore.set({ ...defaultScenario });
  });

  it("renders the shell and loads workspaces through Apollo", async () => {
    renderApp();
    expect(screen.getByRole("heading", { name: "FrameDesk" })).toBeInTheDocument();
    expect(await screen.findByLabelText("Workspace")).toBeInTheDocument();
    expect(await screen.findByText("Launch Announcement Reel")).toBeInTheDocument();
  });

  it("labels the workspace and role controls for keyboard and screen reader users", async () => {
    renderApp();
    const workspace = await screen.findByLabelText("Workspace");
    const role = await screen.findByLabelText("Role");
    expect(workspace.tagName).toBe("SELECT");
    expect(role.tagName).toBe("SELECT");
  });

  it("shows only beta items after switching workspace", async () => {
    // covers: workspace isolation, value sourcing lists items for the selected workspace
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");
    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-beta");
    expect(await screen.findByText("Beta Launch Teaser")).toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
    expect(screen.queryByText("Trailer Cut v2")).not.toBeInTheDocument();
  });

  it("blocks publish with a reason for a still processing item", async () => {
    // covers: processing guard, item processingStatus from the server
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole("button", { name: "Open Trailer Cut v2" }));
    expect(await screen.findByText(/still processing/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish" })).toBeDisabled();
  });

  it("navigates back from detail to the list", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole("button", { name: "Open Trailer Cut v2" }));
    await screen.findByText(/still processing/i);
    await user.click(screen.getByRole("button", { name: "Back to list" }));
    expect(screen.queryByText(/still processing/i)).not.toBeInTheDocument();
  });

  it("publishes a ready draft and confirms the new status", async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(
      await screen.findByRole("button", { name: "Open Behind the Scenes Photo Set" }),
    );
    const publishButton = await screen.findByRole("button", { name: "Publish" });
    expect(publishButton).toBeEnabled();
    await user.click(publishButton);
    const detail = publishButton.closest('[aria-label="Content detail"]') as HTMLElement;
    expect(await within(detail).findByText("PUBLISHED")).toBeInTheDocument();
  });

  it("lets an editor edit but not publish", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");
    await user.selectOptions(screen.getByLabelText("Role"), "EDITOR");
    await user.click(screen.getByRole("button", { name: "Open Behind the Scenes Photo Set" }));
    expect(await screen.findByText(/can publish: no/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(screen.getByLabelText(/title/i)).toBeEnabled();
  });

  it("turns on a failure scenario from the panel", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");
    const previous = scenarioStore.get().forceProcessing;
    await user.click(screen.getByLabelText(/force video processing/i));
    expect(scenarioStore.get().forceProcessing).toBe(!previous);
  });
});
