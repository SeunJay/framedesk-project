import { beforeEach, describe, expect, it } from "vitest";
import { createClient } from "./client";
import {
  GET_CONTENT_ITEM,
  GET_PERMISSIONS,
  GET_WORKSPACES,
  GET_WORKSPACE_CONTENT,
  PUBLISH_CONTENT,
  SET_ROLE,
  UNPUBLISH_CONTENT,
  UPDATE_CONTENT,
} from "./operations";
import { defaultScenario, scenarioStore } from "./types";

function resetScenario() {
  scenarioStore.set({ ...defaultScenario });
}

describe("mock GraphQL service", () => {
  beforeEach(() => {
    resetScenario();
  });

  it("returns both seeded workspaces", async () => {
    // Arrange
    const client = createClient();
    // Act
    const result = await client.query<{ workspaces: { id: string; name: string }[] }>({
      query: GET_WORKSPACES,
    });
    // Assert
    expect(result.data!.workspaces.map((w) => w.name)).toEqual(["Alpha Studio", "Beta Channel"]);
  });

  it("returns only the requested workspace content", async () => {
    // covers: value sourcing lists items for the selected workspace
    const client = createClient();
    const alpha = await client.query<{ content: { id: string }[] }>({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: "ws-alpha" },
    });
    const beta = await client.query<{ content: { id: string }[] }>({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: "ws-beta" },
    });
    expect(alpha.data!.content.map((item) => item.id)).toEqual(["c1", "c2", "c3", "c4"]);
    expect(beta.data!.content.map((item) => item.id)).toEqual(["c5", "c6"]);
  });

  it("reports owner capabilities by default", async () => {
    // covers: value sourcing shows capabilities from the mock server role
    const client = createClient();
    const result = await client.query<{
      permissions: { role: string; canEdit: boolean; canPublish: boolean };
    }>({ query: GET_PERMISSIONS, variables: { workspaceId: "ws-alpha" } });
    expect(result.data!.permissions).toMatchObject({
      role: "OWNER",
      canView: true,
      canEdit: true,
      canPublish: true,
      canUnpublish: true,
    });
  });

  it("reports editor and viewer capabilities after a role change", async () => {
    const client = createClient();
    await client.mutate({
      mutation: SET_ROLE,
      variables: { workspaceId: "ws-alpha", role: "EDITOR" },
    });
    const editor = await client.query<{ permissions: Record<string, unknown> }>({
      query: GET_PERMISSIONS,
      variables: { workspaceId: "ws-alpha" },
      fetchPolicy: "network-only",
    });
    expect(editor.data!.permissions).toMatchObject({
      role: "EDITOR",
      canEdit: true,
      canPublish: false,
      canUnpublish: false,
    });

    await client.mutate({
      mutation: SET_ROLE,
      variables: { workspaceId: "ws-alpha", role: "VIEWER" },
    });
    const viewer = await client.query<{ permissions: Record<string, unknown> }>({
      query: GET_PERMISSIONS,
      variables: { workspaceId: "ws-alpha" },
      fetchPolicy: "network-only",
    });
    expect(viewer.data!.permissions).toMatchObject({
      role: "VIEWER",
      canEdit: false,
      canPublish: false,
    });
  });

  it("publishes a ready draft for an owner", async () => {
    const client = createClient();
    const result = await client.mutate<{ publishContent: { publicationStatus: string } }>({
      mutation: PUBLISH_CONTENT,
      variables: { id: "c2", idempotencyKey: "key-1" },
    });
    expect(result.data?.publishContent.publicationStatus).toBe("PUBLISHED");
  });

  it("refuses to publish for an editor with a forbidden error", async () => {
    // covers: server rechecks role on every mutation
    const client = createClient();
    await client.mutate({
      mutation: SET_ROLE,
      variables: { workspaceId: "ws-alpha", role: "EDITOR" },
    });
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c2", idempotencyKey: "key-editor" },
      }),
    ).rejects.toThrow(/permission/i);
  });

  it("refuses to publish a still processing item with a validation error", async () => {
    // covers: processing guard held on the server as well as the client
    const client = createClient();
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c3", idempotencyKey: "key-processing" },
      }),
    ).rejects.toThrow(/processing/i);
  });

  it("times out once when asked, then clears the switch", async () => {
    // covers: timeout recovery leaves truth to a later refetch, never to the failed call
    const client = createClient();
    scenarioStore.set({ timeoutNextMutation: true });
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c2", idempotencyKey: "key-timeout" },
      }),
    ).rejects.toThrow(/timeout/i);
    expect(scenarioStore.get().timeoutNextMutation).toBe(false);

    const after = await client.query<{ contentItem: { publicationStatus: string } }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c2" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.publicationStatus).toBe("DRAFT");
  });

  it("drops the role on the next publish when that scenario is on", async () => {
    const client = createClient();
    scenarioStore.set({ dropRoleOnNextPublish: true });
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c2", idempotencyKey: "key-drop" },
      }),
    ).rejects.toThrow(/permission/i);
    expect(scenarioStore.get().dropRoleOnNextPublish).toBe(false);
    const permissions = await client.query<{ permissions: { role: string } }>({
      query: GET_PERMISSIONS,
      variables: { workspaceId: "ws-alpha" },
      fetchPolicy: "network-only",
    });
    expect(permissions.data!.permissions.role).toBe("VIEWER");
  });

  it("refuses an edit from a viewer", async () => {
    const client = createClient();
    await client.mutate({
      mutation: SET_ROLE,
      variables: { workspaceId: "ws-alpha", role: "VIEWER" },
    });
    await expect(
      client.mutate({
        mutation: UPDATE_CONTENT,
        variables: { id: "c2", title: "New title", visibility: "PUBLIC" },
      }),
    ).rejects.toThrow(/permission/i);
  });

  it("unpublishes a published item for an owner", async () => {
    const client = createClient();
    const result = await client.mutate<{ unpublishContent: { publicationStatus: string } }>({
      mutation: UNPUBLISH_CONTENT,
      variables: { id: "c1", idempotencyKey: "key-unpublish" },
    });
    expect(result.data?.unpublishContent.publicationStatus).toBe("DRAFT");
  });

  it("reports not found for an unknown content item", async () => {
    const client = createClient();
    await expect(
      client.query({ query: GET_CONTENT_ITEM, variables: { id: "missing" } }),
    ).rejects.toThrow(/not found/i);
  });
});
