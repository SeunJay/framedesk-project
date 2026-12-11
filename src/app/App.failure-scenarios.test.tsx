import { beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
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

async function openDetail(title: string) {
  const user = userEvent.setup();
  renderApp();
  await user.click(await screen.findByRole("button", { name: `Open ${title}` }));
  const detail = document.querySelector('[aria-label="Content detail"]') as HTMLElement;
  return { user, detail };
}

describe("failure scenario controls", () => {
  beforeEach(() => {
    scenarioStore.set({ ...defaultScenario });
  });

  it("starts with every case off and turn all off clears them", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    const panel = screen.getByTestId("scenario-panel");
    for (const label of [
      /slow list replies/i,
      /timeout next publish/i,
      /drop role on next publish/i,
      /force video processing/i,
    ]) {
      expect(screen.getByLabelText(label)).not.toBeChecked();
      expect(within(panel).getByText(label)).toBeInTheDocument();
    }

    await user.click(screen.getByLabelText(/slow list replies/i));
    await user.click(screen.getByLabelText(/force video processing/i));
    expect(scenarioStore.get().slowListMs).toBeGreaterThan(0);
    expect(scenarioStore.get().forceProcessing).toBe(true);

    await user.click(screen.getByRole("button", { name: "Turn all off" }));
    expect(scenarioStore.get()).toEqual(defaultScenario);
    expect(screen.getByLabelText(/slow list replies/i)).not.toBeChecked();
    expect(screen.getByLabelText(/force video processing/i)).not.toBeChecked();
  });

  it("shows processing live for a video and blocks its publish", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");
    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-beta");
    await user.click(await screen.findByRole("button", { name: "Open Beta Launch Teaser" }));
    const detail = document.querySelector('[aria-label="Content detail"]') as HTMLElement;

    expect(await within(detail).findByRole("button", { name: "Publish" })).toBeEnabled();

    await user.click(screen.getByLabelText(/force video processing/i));
    expect(await within(detail).findByText(/still processing/i)).toBeInTheDocument();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(scenarioStore.get().forceProcessing).toBe(true);

    await user.click(screen.getByLabelText(/force video processing/i));
    await waitFor(() =>
      expect(within(detail).getByRole("button", { name: "Publish" })).toBeEnabled(),
    );
    expect(within(detail).queryByText(/still processing/i)).not.toBeInTheDocument();
  });

  it("clears the old workspace list at once while slow replies are on", async () => {
    const user = userEvent.setup();
    renderApp();
    await screen.findByText("Launch Announcement Reel");

    await user.click(screen.getByLabelText(/slow list replies/i));
    expect(scenarioStore.get().slowListMs).toBeGreaterThan(0);

    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-beta");
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
    expect(screen.queryByText("Trailer Cut v2")).not.toBeInTheDocument();
    expect(screen.queryByText("No content matches your filters.")).not.toBeInTheDocument();
    expect(screen.queryByText("This workspace has no content yet.")).not.toBeInTheDocument();

    expect(
      await screen.findByText("Beta Launch Teaser", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Launch Announcement Reel")).not.toBeInTheDocument();
  });

  it("drops the role on the next publish, shows the refusal, and clears itself", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.click(screen.getByLabelText(/drop role on next publish/i));
    await user.click(within(detail).getByRole("button", { name: "Publish" }));

    expect(await within(detail).findByRole("alert")).toBeInTheDocument();
    expect(within(detail).getByText("DRAFT")).toBeInTheDocument();
    expect(within(detail).queryByText("PUBLISHED")).not.toBeInTheDocument();
    await waitFor(() => expect(scenarioStore.get().dropRoleOnNextPublish).toBe(false));
    expect(screen.getByLabelText(/drop role on next publish/i)).not.toBeChecked();
  });

  it("marks the outcome unknown on a timeout and only confirms on check status", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.click(screen.getByLabelText(/timeout next publish/i));
    await user.click(within(detail).getByRole("button", { name: "Publish" }));

    expect(
      await within(detail).findByText(
        "Outcome unknown. Check the status to see what the server confirmed.",
      ),
    ).toBeInTheDocument();
    expect(within(detail).getByText("DRAFT")).toBeInTheDocument();
    expect(within(detail).queryByText("PUBLISHED")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/timeout next publish/i)).not.toBeChecked();

    await user.click(within(detail).getByRole("button", { name: "Check status" }));
    expect(await within(detail).findByText("PUBLISHED")).toBeInTheDocument();
    expect(within(detail).queryByText(/outcome unknown/i)).not.toBeInTheDocument();
  });

  it("keeps an unpublish unknown until check status confirms DRAFT", async () => {
    const { user, detail } = await openDetail("Launch Announcement Reel");
    await user.click(screen.getByLabelText(/timeout next publish/i));
    await user.click(within(detail).getByRole("button", { name: "Unpublish" }));

    expect(
      await within(detail).findByText(
        "Outcome unknown. Check the status to see what the server confirmed.",
      ),
    ).toBeInTheDocument();
    expect(within(detail).getByText("PUBLISHED")).toBeInTheDocument();
    expect(within(detail).queryByText("DRAFT")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/timeout next publish/i)).not.toBeChecked();

    await user.click(within(detail).getByRole("button", { name: "Check status" }));
    expect(await within(detail).findByText("DRAFT")).toBeInTheDocument();
    expect(within(detail).queryByText(/outcome unknown/i)).not.toBeInTheDocument();
  });

  it("blocks a processing publish up front and leaves the timeout armed", async () => {
    const { user, detail } = await openDetail("Trailer Cut v2");
    expect(await within(detail).findByText(/still processing/i)).toBeInTheDocument();

    await user.click(screen.getByLabelText(/timeout next publish/i));
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(within(detail).queryByText(/outcome unknown/i)).not.toBeInTheDocument();
    expect(scenarioStore.get().timeoutNextMutation).toBe(true);
    expect(screen.getByLabelText(/timeout next publish/i)).toBeChecked();
  });

  it("lets the dropped role win over the timeout and keeps the timeout armed", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.click(screen.getByLabelText(/drop role on next publish/i));
    await user.click(screen.getByLabelText(/timeout next publish/i));

    await user.click(within(detail).getByRole("button", { name: "Publish" }));

    const alert = await within(detail).findByRole("alert");
    expect(alert).toHaveTextContent(/do not have permission to publish/i);
    expect(within(detail).getByText("DRAFT")).toBeInTheDocument();
    expect(within(detail).queryByText(/outcome unknown/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/timeout next publish/i)).toBeChecked();
    expect(scenarioStore.get().timeoutNextMutation).toBe(true);
  });
});
