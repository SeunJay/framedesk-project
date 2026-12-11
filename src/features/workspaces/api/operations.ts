import { gql, type TypedDocumentNode } from "@apollo/client";
import type { Workspace } from "@/features/workspaces/types";

export type GetWorkspacesData = { workspaces: Workspace[] };

export const GET_WORKSPACES: TypedDocumentNode<GetWorkspacesData, Record<string, never>> = gql`
  query GetWorkspaces {
    workspaces {
      id
      name
    }
  }
`;
