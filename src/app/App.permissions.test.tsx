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

async function openDetail(title: string) {
  const user = userEvent.setup();
  renderApp();
  await user.click(await screen.findByRole("button", { name: `Open ${title}` }));
  const detail = document.querySelector('[aria-label="Content detail"]') as HTMLElement;
  expect(detail).not.toBeNull();
  return { user, detail };
}

describe("permissions and live role switching", () => {
  beforeEach(() => {
    scenarioStore.set({ ...defaultScenario });
  });

  it("updates every control at once when the role changes while detail is open, with no reload", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    expect(within(detail).getByLabelText(/title/i)).toBeEnabled();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeEnabled();

    await user.selectOptions(screen.getByLabelText("Role"), "VIEWER");
    expect(await screen.findByText(/can edit: no/i)).toBeInTheDocument();
    expect(within(detail).getByLabelText(/title/i)).toBeDisabled();
    expect(within(detail).getByRole("button", { name: "Save changes" })).toBeDisabled();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(within(detail).getByRole("button", { name: "Unpublish" })).toBeDisabled();
    expect(within(detail).getByText(/read only access/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Role"), "EDITOR");
    expect(await screen.findByText(/can publish: no/i)).toBeInTheDocument();
    expect(within(detail).getByLabelText(/title/i)).toBeEnabled();
    expect(within(detail).getByRole("button", { name: "Save changes" })).toBeEnabled();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(within(detail).getByText(/editors can edit but cannot publish/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Role"), "OWNER");
    await screen.findByText(/can publish: yes/i);
    expect(within(detail).getByLabelText(/title/i)).toBeEnabled();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeEnabled();
  });

  it("lets an editor keep editing after a live switch but never publish or unpublish", async () => {
    const { user, detail } = await openDetail("Launch Announcement Reel");
    await user.selectOptions(screen.getByLabelText("Role"), "EDITOR");
    expect(await screen.findByText(/can publish: no/i)).toBeInTheDocument();

    expect(within(detail).getByRole("button", { name: "Unpublish" })).toBeDisabled();
    const titleInput = within(detail).getByLabelText(/title/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Launch Announcement Reel Updated");
    await user.click(within(detail).getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByRole("button", { name: "Open Launch Announcement Reel Updated" }),
    ).toBeInTheDocument();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
  });

  it("shows a clear message and restores the correct controls after a server refusal", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.click(screen.getByLabelText(/drop role on next publish/i));
    await user.click(within(detail).getByRole("button", { name: "Publish" }));

    const alert = await within(detail).findByRole("alert");
    expect(alert).toHaveTextContent(/do not have permission to publish/i);
    expect(within(detail).getByText("DRAFT")).toBeInTheDocument();

    expect(await screen.findByText(/can publish: no/i)).toBeInTheDocument();
    expect((screen.getByLabelText("Role") as HTMLSelectElement).value).toBe("VIEWER");
    expect(within(detail).getByLabelText(/title/i)).toBeDisabled();
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeDisabled();
    expect(within(detail).getByText(/read only access/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Role"), "OWNER");
    await screen.findByText(/can publish: yes/i);
    expect(within(detail).getByRole("button", { name: "Publish" })).toBeEnabled();
  });

  it("keeps the list browsable for a viewer with read only detail", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.selectOptions(screen.getByLabelText("Role"), "VIEWER");
    expect(await screen.findByText(/can edit: no/i)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Open Launch Announcement Reel" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open Launch Announcement Reel" }));
    expect(await within(detail).findByDisplayValue("Launch Announcement Reel")).toBeInTheDocument();
    expect(within(detail).getByLabelText(/title/i)).toBeDisabled();
  });
});
