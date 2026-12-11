import { ApolloLink, Observable } from "@apollo/client";
import { seedContent, seedRole, seedWorkspaces } from "./seed";
import type { ContentItem, Permissions, Role } from "./types";
import { scenarioStore } from "./types";

function cloneItem(item: ContentItem): ContentItem {
  return { ...item };
}

function capabilitiesForRole(role: Role): Omit<Permissions, "workspaceId" | "role"> {
  if (role === "OWNER") {
    return { canView: true, canEdit: true, canPublish: true, canUnpublish: true };
  }
  if (role === "EDITOR") {
    return { canView: true, canEdit: true, canPublish: false, canUnpublish: false };
  }
  return { canView: true, canEdit: false, canPublish: false, canUnpublish: false };
}

function errorResult(message: string, code: string) {
  return {
    errors: [
      {
        message,
        extensions: { code },
      },
    ],
  };
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function createMockLink() {
  const items = new Map<string, ContentItem>();
  seedContent.forEach((item) => items.set(item.id, cloneItem(item)));
  let roleByWorkspace = new Map<string, Role>();
  seedWorkspaces.forEach((workspace) => roleByWorkspace.set(workspace.id, seedRole));
  const appliedKeys = new Set<string>();

  const link = new ApolloLink((operation) => {
    return new Observable((observer) => {
      let cancelled = false;
      const scenario = scenarioStore.get();
      const variables = operation.variables as Record<string, unknown>;

      void (async () => {
        try {
          if (operation.operationName === "GetWorkspaces") {
            await delay(0);
            if (cancelled) return;
            observer.next({ data: { workspaces: seedWorkspaces.map((w) => ({ ...w })) } });
            observer.complete();
            return;
          }

          if (operation.operationName === "GetPermissions") {
            const workspaceId = String(variables.workspaceId ?? "");
            const role = roleByWorkspace.get(workspaceId) ?? "VIEWER";
            await delay(0);
            if (cancelled) return;
            const data: Permissions = {
              workspaceId,
              role,
              ...capabilitiesForRole(role),
            };
            const payload = {
              workspaceId: data.workspaceId,
              role: data.role,
              canView: data.canView,
              canEdit: data.canEdit,
              canPublish: data.canPublish,
              canUnpublish: data.canUnpublish,
            };
            observer.next({ data: { permissions: payload } });
            observer.complete();
            return;
          }

          if (operation.operationName === "SetRole") {
            const workspaceId = String(variables.workspaceId ?? "");
            const nextRole = variables.role as Role;
            roleByWorkspace.set(workspaceId, nextRole);
            await delay(0);
            if (cancelled) return;
            const role = roleByWorkspace.get(workspaceId) ?? nextRole;
            observer.next({
              data: {
                setRole: {
                  workspaceId,
                  role,
                  ...capabilitiesForRole(role),
                },
              },
            });
            observer.complete();
            return;
          }

          if (operation.operationName === "GetWorkspaceContent") {
            if (scenario.slowListMs > 0) {
              await delay(scenario.slowListMs);
            } else {
              await delay(0);
            }
            if (cancelled) return;
            const workspaceId = String(variables.workspaceId ?? "");
            const list = [...items.values()]
              .filter((item) => item.workspaceId === workspaceId)
              .map((item) => {
                const copy = cloneItem(item);
                if (scenario.forceProcessing && copy.type === "VIDEO") {
                  copy.processingStatus = "PROCESSING";
                }
                return copy;
              });
            observer.next({ data: { content: list } });
            observer.complete();
            return;
          }

          if (operation.operationName === "GetContentItem") {
            await delay(0);
            if (cancelled) return;
            const id = String(variables.id ?? "");
            const found = items.get(id);
            if (!found) {
              observer.next(errorResult("Content item not found.", "NOT_FOUND"));
              observer.complete();
              return;
            }
            const copy = cloneItem(found);
            if (scenario.forceProcessing && copy.type === "VIDEO") {
              copy.processingStatus = "PROCESSING";
            }
            observer.next({ data: { contentItem: copy } });
            observer.complete();
            return;
          }

          if (operation.operationName === "UpdateContent") {
            await delay(0);
            if (cancelled) return;
            const id = String(variables.id ?? "");
            const found = items.get(id);
            if (!found) {
              observer.next(errorResult("Content item not found.", "NOT_FOUND"));
              observer.complete();
              return;
            }
            const role = roleByWorkspace.get(found.workspaceId) ?? "VIEWER";
            if (role === "VIEWER") {
              observer.next(errorResult("You do not have permission to edit this content.", "FORBIDDEN"));
              observer.complete();
              return;
            }
            if (typeof variables.title === "string" && variables.title.trim().length > 0) {
              found.title = variables.title;
            }
            if (variables.visibility === "PUBLIC" || variables.visibility === "PRIVATE") {
              found.visibility = variables.visibility;
            }
            found.updatedAt = new Date().toISOString();
            observer.next({ data: { updateContent: cloneItem(found) } });
            observer.complete();
            return;
          }

          if (operation.operationName === "PublishContent") {
            if (scenario.timeoutNextMutation) {
              scenarioStore.set({ timeoutNextMutation: false });
              await delay(30);
              if (cancelled) return;
              observer.error(new Error("Network timeout while publishing. Please check the status."));
              return;
            }
            await delay(0);
            if (cancelled) return;
            const id = String(variables.id ?? "");
            const idempotencyKey = String(variables.idempotencyKey ?? "");
            const found = items.get(id);
            if (!found) {
              observer.next(errorResult("Content item not found.", "NOT_FOUND"));
              observer.complete();
              return;
            }
            if (idempotencyKey && appliedKeys.has(idempotencyKey)) {
              observer.next({ data: { publishContent: cloneItem(found) } });
              observer.complete();
              return;
            }
            if (scenario.dropRoleOnNextPublish) {
              scenarioStore.set({ dropRoleOnNextPublish: false });
              roleByWorkspace.set(found.workspaceId, "VIEWER");
            }
            const effectiveProcessing =
              scenario.forceProcessing && found.type === "VIDEO" ? "PROCESSING" : found.processingStatus;
            if (effectiveProcessing === "PROCESSING") {
              observer.next(errorResult("This item is still processing and cannot be published yet.", "VALIDATION"));
              observer.complete();
              return;
            }
            const role = roleByWorkspace.get(found.workspaceId) ?? "VIEWER";
            if (role !== "OWNER") {
              observer.next(
                errorResult("You do not have permission to publish this content.", "FORBIDDEN"),
              );
              observer.complete();
              return;
            }
            found.publicationStatus = "PUBLISHED";
            found.updatedAt = new Date().toISOString();
            if (idempotencyKey) appliedKeys.add(idempotencyKey);
            observer.next({ data: { publishContent: cloneItem(found) } });
            observer.complete();
            return;
          }

          if (operation.operationName === "UnpublishContent") {
            if (scenario.timeoutNextMutation) {
              scenarioStore.set({ timeoutNextMutation: false });
              await delay(30);
              if (cancelled) return;
              observer.error(new Error("Network timeout while unpublishing. Please check the status."));
              return;
            }
            await delay(0);
            if (cancelled) return;
            const id = String(variables.id ?? "");
            const idempotencyKey = String(variables.idempotencyKey ?? "");
            const found = items.get(id);
            if (!found) {
              observer.next(errorResult("Content item not found.", "NOT_FOUND"));
              observer.complete();
              return;
            }
            if (idempotencyKey && appliedKeys.has(idempotencyKey)) {
              observer.next({ data: { unpublishContent: cloneItem(found) } });
              observer.complete();
              return;
            }
            const role = roleByWorkspace.get(found.workspaceId) ?? "VIEWER";
            if (role !== "OWNER") {
              observer.next(
                errorResult("You do not have permission to unpublish this content.", "FORBIDDEN"),
              );
              observer.complete();
              return;
            }
            found.publicationStatus = "DRAFT";
            found.updatedAt = new Date().toISOString();
            if (idempotencyKey) appliedKeys.add(idempotencyKey);
            observer.next({ data: { unpublishContent: cloneItem(found) } });
            observer.complete();
            return;
          }

          await delay(0);
          if (cancelled) return;
          observer.next(errorResult(`No mock handler for ${operation.operationName ?? "operation"}.`, "NOT_IMPLEMENTED"));
          observer.complete();
        } catch (err) {
          if (!cancelled) observer.error(err instanceof Error ? err : new Error(String(err)));
        }
      })();

      return () => {
        cancelled = true;
      };
    });
  });

  return link;
}
