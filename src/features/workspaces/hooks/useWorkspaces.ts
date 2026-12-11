import { useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";

import { GET_WORKSPACES } from "@/features/workspaces/api/operations";

export function useWorkspaces() {
  const query = useQuery(GET_WORKSPACES);
  const workspaces = query.data?.workspaces ?? [];
  const [workspaceId, setWorkspaceId] = useState("");

  useEffect(() => {
    if (!workspaceId && workspaces.length > 0) {
      setWorkspaceId(workspaces[0].id);
    }
  }, [workspaces, workspaceId]);

  return { workspaces, workspaceId, setWorkspaceId };
}
