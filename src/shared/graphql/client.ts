import { ApolloClient, InMemoryCache } from "@apollo/client";
import { createMockLink } from "./mockLink";

export function createClient() {
  return new ApolloClient({
    link: createMockLink(),
    cache: new InMemoryCache(),
  });
}

export const client = createClient();
