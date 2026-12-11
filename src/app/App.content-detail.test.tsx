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

describe("content detail edit and publish flow", () => {
  beforeEach(() => {
    scenarioStore.set({ ...defaultScenario });
  });

  it("saving a new title updates detail and list together", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    const titleInput = within(detail).getByLabelText(/title/i);
    await user.clear(titleInput);
    await user.type(titleInput, "Behind the Scenes Photo Set Revised");
    await user.click(within(detail).getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByRole("button", { name: "Open Behind the Scenes Photo Set Revised" }),
    ).toBeInTheDocument();
    expect(
      within(detail).getByDisplayValue("Behind the Scenes Photo Set Revised"),
    ).toBeInTheDocument();
  });

  it("refuses a blank title and offers a retry path", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    const titleInput = within(detail).getByLabelText(/title/i);
    await user.clear(titleInput);
    await user.click(within(detail).getByRole("button", { name: "Save changes" }));

    expect(await within(detail).findByText(/enter a title/i)).toBeInTheDocument();
    expect(within(detail).getByRole("button", { name: "Retry save" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Open Behind the Scenes Photo Set" }),
    ).toBeInTheDocument();
  });

  it("unpublishes a published item and confirms the new status", async () => {
    const { user, detail } = await openDetail("Launch Announcement Reel");
    await user.click(within(detail).getByRole("button", { name: "Unpublish" }));
    expect(await within(detail).findByText("DRAFT")).toBeInTheDocument();
  });

  it("keeps the old status and shows a plain error when publishing is refused", async () => {
    const { user, detail } = await openDetail("Behind the Scenes Photo Set");
    await user.click(screen.getByLabelText(/drop role on next publish/i));
    await user.click(within(detail).getByRole("button", { name: "Publish" }));

    expect(await within(detail).findByRole("alert")).toBeInTheDocument();
    expect(within(detail).getByText("DRAFT")).toBeInTheDocument();
  });

  it("never shows a final status after a timeout until status is checked", async () => {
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

    await user.click(within(detail).getByRole("button", { name: "Check status" }));
    expect(await within(detail).findByText("PUBLISHED")).toBeInTheDocument();
  });
});
