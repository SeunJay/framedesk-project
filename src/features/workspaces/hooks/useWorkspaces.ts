import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GET_WORKSPACES } from "@/features/workspaces/api/operations";
import type { Workspace } from "@/features/workspaces/types";

type WorkspacesData = { workspaces: Workspace[] };

export function useWorkspaces() {
  const query = useQuery<WorkspacesData>(GET_WORKSPACES);
  const workspaces = query.data?.workspaces ?? [];
  const [workspaceId, setWorkspaceId] = useState("");

  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, workspaceId]);

  return { workspaces, workspaceId, setWorkspaceId };
}
