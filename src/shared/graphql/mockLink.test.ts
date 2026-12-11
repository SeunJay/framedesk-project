import { beforeEach, describe, expect, it } from "vitest";
import { createClient } from "./client";
import { GET_WORKSPACES } from "@/features/workspaces/api/operations";
import { GET_PERMISSIONS, SET_ROLE } from "@/features/permissions/api/operations";
import {
  GET_CONTENT_ITEM,
  GET_WORKSPACE_CONTENT,
  PUBLISH_CONTENT,
  UNPUBLISH_CONTENT,
  UPDATE_CONTENT,
} from "@/features/content/api/operations";
import { defaultScenario, scenarioStore } from "@/shared/scenario/store";
import type { ContentItem } from "./types";

function resetScenario() {
  scenarioStore.set({ ...defaultScenario });
}

async function codeOf(promise: Promise<unknown>): Promise<string | undefined> {
  try {
    await promise;
    return undefined;
  } catch (err) {
    const e = err as {
      errors?: { extensions?: { code?: string } }[];
      graphQLErrors?: { extensions?: { code?: string } }[];
    };
    const list = e.errors ?? e.graphQLErrors;
    return list?.[0]?.extensions?.code;
  }
}

describe("mock GraphQL service", () => {
  beforeEach(() => {
    resetScenario();
  });

  it("returns both seeded workspaces", async () => {
    const client = createClient();
    const result = await client.query<{ workspaces: { id: string; name: string }[] }>({
      query: GET_WORKSPACES,
    });
    expect(result.data!.workspaces.map((w) => w.name)).toEqual(["Alpha Studio", "Beta Channel"]);
  });

  it("returns only the requested workspace content", async () => {
    // covers: AC-3, value sourcing lists items for the selected workspace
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
    expect(beta.data!.content.map((item) => item.id)).toEqual(["c5", "c6", "c7", "c8"]);
    expect(
      alpha.data!.content.every(
        (item) => (item as unknown as { workspaceId: string }).workspaceId === "ws-alpha",
      ),
    ).toBe(true);
  });

  it("seeds four items per workspace covering every type and status", async () => {
    // covers: AC-2
    const client = createClient();
    for (const workspaceId of ["ws-alpha", "ws-beta"]) {
      const result = await client.query<{ content: ContentItem[] }>({
        query: GET_WORKSPACE_CONTENT,
        variables: { workspaceId },
        fetchPolicy: "network-only",
      });
      const items = result.data!.content;
      expect(items).toHaveLength(4);
      expect(new Set(items.map((i) => i.type))).toEqual(new Set(["VIDEO", "IMAGE", "ARTICLE"]));
      expect(new Set(items.map((i) => i.publicationStatus))).toEqual(
        new Set(["DRAFT", "PUBLISHED", "ARCHIVED"]),
      );
      expect(new Set(items.map((i) => i.visibility))).toEqual(new Set(["PUBLIC", "PRIVATE"]));
      expect(new Set(items.map((i) => i.processingStatus))).toEqual(
        new Set(["READY", "PROCESSING", "FAILED"]),
      );
      expect(items.every((i) => i.workspaceId === workspaceId)).toBe(true);
    }
  });

  it("reports owner capabilities by default", async () => {
    // covers: AC-4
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

  it("reports viewer capabilities for an unknown workspace", async () => {
    // covers: AC-4
    const client = createClient();
    const result = await client.query<{ permissions: { role: string; canEdit: boolean } }>({
      query: GET_PERMISSIONS,
      variables: { workspaceId: "ws-missing" },
    });
    expect(result.data!.permissions).toMatchObject({
      role: "VIEWER",
      canEdit: false,
      canPublish: false,
    });
    const list = await client.query<{ content: unknown[] }>({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: "ws-missing" },
    });
    expect(list.data!.content).toEqual([]);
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
    // covers: AC-6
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
    expect(
      await codeOf(
        client.mutate({
          mutation: PUBLISH_CONTENT,
          variables: { id: "c2", idempotencyKey: "key-editor-2" },
        }),
      ),
    ).toBe("FORBIDDEN");
  });

  it("refuses to publish a still processing item with a validation error", async () => {
    // covers: AC-6
    const client = createClient();
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c3", idempotencyKey: "key-processing" },
      }),
    ).rejects.toThrow(/processing/i);
    expect(
      await codeOf(
        client.mutate({
          mutation: PUBLISH_CONTENT,
          variables: { id: "c3", idempotencyKey: "key-processing-2" },
        }),
      ),
    ).toBe("VALIDATION");
  });

  it("applies a timed out publish on the server and loses only the reply", async () => {
    // covers: AC-8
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
    expect(after.data!.contentItem.publicationStatus).toBe("PUBLISHED");
  });

  it("applies a timed out unpublish on the server and loses only the reply", async () => {
    // covers: AC-8
    const client = createClient();
    scenarioStore.set({ timeoutNextMutation: true });
    await expect(
      client.mutate({
        mutation: UNPUBLISH_CONTENT,
        variables: { id: "c1", idempotencyKey: "key-timeout-unpublish" },
      }),
    ).rejects.toThrow(/timeout/i);
    const after = await client.query<{ contentItem: { publicationStatus: string } }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c1" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.publicationStatus).toBe("DRAFT");
  });

  it("does not consume the timeout switch when a guard refuses the publish", async () => {
    // covers: AC-8
    const client = createClient();
    scenarioStore.set({ timeoutNextMutation: true });
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c3", idempotencyKey: "key-refused" },
      }),
    ).rejects.toThrow(/processing/i);
    expect(scenarioStore.get().timeoutNextMutation).toBe(true);
    // The update mutation is not timed out by this switch.
    const updated = await client.mutate<{ updateContent: { title: string } }>({
      mutation: UPDATE_CONTENT,
      variables: { id: "c2", title: "Edited While Timeout Armed" },
    });
    expect(updated.data?.updateContent.title).toBe("Edited While Timeout Armed");
    expect(scenarioStore.get().timeoutNextMutation).toBe(true);
  });

  it("returns the current item unchanged for a repeated idempotency key", async () => {
    // covers: AC-7
    const client = createClient();
    const first = await client.mutate<{ publishContent: ContentItem }>({
      mutation: PUBLISH_CONTENT,
      variables: { id: "c2", idempotencyKey: "key-repeat" },
    });
    const second = await client.mutate<{ publishContent: ContentItem }>({
      mutation: PUBLISH_CONTENT,
      variables: { id: "c2", idempotencyKey: "key-repeat" },
    });
    expect(second.data?.publishContent.publicationStatus).toBe("PUBLISHED");
    expect(second.data?.publishContent.updatedAt).toBe(first.data?.publishContent.updatedAt);
    // A new key on an item already in the target status is also a success, unchanged.
    const third = await client.mutate<{ publishContent: ContentItem }>({
      mutation: PUBLISH_CONTENT,
      variables: { id: "c2", idempotencyKey: "key-new-on-published" },
    });
    expect(third.data?.publishContent.publicationStatus).toBe("PUBLISHED");
    expect(third.data?.publishContent.updatedAt).toBe(first.data?.publishContent.updatedAt);
  });

  it("rejects a blank title and leaves the item unchanged", async () => {
    // covers: AC-6
    const client = createClient();
    expect(
      await codeOf(
        client.mutate({
          mutation: UPDATE_CONTENT,
          variables: { id: "c2", title: "   ", visibility: "PUBLIC" },
        }),
      ),
    ).toBe("VALIDATION");
    const after = await client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c2" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.title).toBe("Behind the Scenes Photo Set");
    expect(after.data!.contentItem.visibility).toBe("PRIVATE");
  });

  it("rejects an invalid visibility and leaves the item unchanged", async () => {
    // covers: AC-6
    const client = createClient();
    expect(
      await codeOf(
        client.mutate({
          mutation: UPDATE_CONTENT,
          variables: { id: "c2", title: "Fine Title", visibility: "HIDDEN" as never },
        }),
      ),
    ).toBe("VALIDATION");
    const after = await client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c2" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.title).toBe("Behind the Scenes Photo Set");
  });

  it("drops the role on the next publish when that scenario is on", async () => {
    // covers: AC-9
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
    const after = await client.query<{ contentItem: { publicationStatus: string } }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c2" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.publicationStatus).toBe("DRAFT");
  });

  it("does not consume the dropped role switch when the processing guard fires first", async () => {
    // covers: AC-9 guard order (processing before the role check)
    const client = createClient();
    scenarioStore.set({ dropRoleOnNextPublish: true });
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c3", idempotencyKey: "key-drop-processing" },
      }),
    ).rejects.toThrow(/processing/i);
    expect(scenarioStore.get().dropRoleOnNextPublish).toBe(true);
    const permissions = await client.query<{ permissions: { role: string } }>({
      query: GET_PERMISSIONS,
      variables: { workspaceId: "ws-alpha" },
      fetchPolicy: "network-only",
    });
    expect(permissions.data!.permissions.role).toBe("OWNER");
  });

  it("shows videos as processing under forceProcessing without storing the change", async () => {
    // covers: AC-9
    const client = createClient();
    scenarioStore.set({ forceProcessing: true });
    const forced = await client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c5" },
      fetchPolicy: "network-only",
    });
    expect(forced.data!.contentItem.processingStatus).toBe("PROCESSING");
    await expect(
      client.mutate({
        mutation: PUBLISH_CONTENT,
        variables: { id: "c5", idempotencyKey: "key-forced" },
      }),
    ).rejects.toThrow(/processing/i);
    scenarioStore.set({ forceProcessing: false });
    const restored = await client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c5" },
      fetchPolicy: "network-only",
    });
    expect(restored.data!.contentItem.processingStatus).toBe("READY");
    expect(restored.data!.contentItem.publicationStatus).toBe("DRAFT");
  });

  it("refuses an edit from a viewer", async () => {
    // covers: AC-6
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
    expect(
      await codeOf(
        client.mutate({
          mutation: UPDATE_CONTENT,
          variables: { id: "c2", title: "New title" },
        }),
      ),
    ).toBe("FORBIDDEN");
  });

  it("edits title and visibility for an authorised caller", async () => {
    // covers: AC-5
    const client = createClient();
    const result = await client.mutate<{ updateContent: ContentItem }>({
      mutation: UPDATE_CONTENT,
      variables: { id: "c2", title: "Renamed Photo Set", visibility: "PUBLIC" },
    });
    expect(result.data?.updateContent).toMatchObject({
      title: "Renamed Photo Set",
      visibility: "PUBLIC",
    });
  });

  it("unpublishes a published item for an owner", async () => {
    // covers: AC-5
    const client = createClient();
    const result = await client.mutate<{ unpublishContent: { publicationStatus: string } }>({
      mutation: UNPUBLISH_CONTENT,
      variables: { id: "c1", idempotencyKey: "key-unpublish" },
    });
    expect(result.data?.unpublishContent.publicationStatus).toBe("DRAFT");
  });

  it("reports not found for an unknown content item on detail and mutations", async () => {
    // covers: AC-6
    const client = createClient();
    await expect(
      client.query({ query: GET_CONTENT_ITEM, variables: { id: "missing" } }),
    ).rejects.toThrow(/not found/i);
    expect(
      await codeOf(client.query({ query: GET_CONTENT_ITEM, variables: { id: "missing" } })),
    ).toBe("NOT_FOUND");
    expect(
      await codeOf(
        client.mutate({
          mutation: PUBLISH_CONTENT,
          variables: { id: "missing", idempotencyKey: "key-missing" },
        }),
      ),
    ).toBe("NOT_FOUND");
    expect(
      await codeOf(
        client.mutate({
          mutation: UPDATE_CONTENT,
          variables: { id: "missing", title: "Anything" },
        }),
      ),
    ).toBe("NOT_FOUND");
  });

  it("delays only the workspace list when the slow list switch is on", async () => {
    // covers: AC-9
    const client = createClient();
    scenarioStore.set({ slowListMs: 120 });
    const started = Date.now();
    const listPromise = client.query<{ content: ContentItem[] }>({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: "ws-alpha" },
      fetchPolicy: "network-only",
    });
    const detailPromise = client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c1" },
      fetchPolicy: "network-only",
    });
    const detail = await detailPromise;
    const detailElapsed = Date.now() - started;
    const list = await listPromise;
    const totalElapsed = Date.now() - started;
    expect(detail.data!.contentItem.id).toBe("c1");
    expect(list.data!.content).toHaveLength(4);
    expect(detailElapsed).toBeLessThan(120);
    expect(totalElapsed).toBeGreaterThanOrEqual(100);
  });

  it("returns an already draft item unchanged when unpublishing again", async () => {
    // covers: AC-7, already in target status returns unchanged as a success
    const client = createClient();
    const first = await client.mutate<{ unpublishContent: ContentItem }>({
      mutation: UNPUBLISH_CONTENT,
      variables: { id: "c1", idempotencyKey: "key-unpublish-once" },
    });
    const second = await client.mutate<{ unpublishContent: ContentItem }>({
      mutation: UNPUBLISH_CONTENT,
      variables: { id: "c1", idempotencyKey: "key-unpublish-new" },
    });
    expect(second.data?.unpublishContent.publicationStatus).toBe("DRAFT");
    expect(second.data?.unpublishContent.updatedAt).toBe(first.data?.unpublishContent.updatedAt);
  });

  it("refuses an unpublish from an editor and leaves the item published", async () => {
    // covers: AC-6, non owner unpublish returns FORBIDDEN
    const client = createClient();
    await client.mutate({
      mutation: SET_ROLE,
      variables: { workspaceId: "ws-alpha", role: "EDITOR" },
    });
    expect(
      await codeOf(
        client.mutate({
          mutation: UNPUBLISH_CONTENT,
          variables: { id: "c1", idempotencyKey: "key-editor-unpublish" },
        }),
      ),
    ).toBe("FORBIDDEN");
    const after = await client.query<{ contentItem: ContentItem }>({
      query: GET_CONTENT_ITEM,
      variables: { id: "c1" },
      fetchPolicy: "network-only",
    });
    expect(after.data!.contentItem.publicationStatus).toBe("PUBLISHED");
  });

  it("shows videos as processing on the list under forced processing", async () => {
    // covers: AC-9, forced processing shows on list and detail reads
    const client = createClient();
    scenarioStore.set({ forceProcessing: true });
    const list = await client.query<{ content: ContentItem[] }>({
      query: GET_WORKSPACE_CONTENT,
      variables: { workspaceId: "ws-beta" },
      fetchPolicy: "network-only",
    });
    const teaser = list.data!.content.find((item) => item.id === "c5");
    const shot = list.data!.content.find((item) => item.id === "c6");
    expect(teaser?.processingStatus).toBe("PROCESSING");
    expect(shot?.processingStatus).toBe("READY");
  });

  it("reports not found when unpublishing an unknown item", async () => {
    // covers: AC-6, unknown id returns NOT_FOUND on every mutation
    const client = createClient();
    expect(
      await codeOf(
        client.mutate({
          mutation: UNPUBLISH_CONTENT,
          variables: { id: "missing", idempotencyKey: "key-missing-unpublish" },
        }),
      ),
    ).toBe("NOT_FOUND");
  });
});
