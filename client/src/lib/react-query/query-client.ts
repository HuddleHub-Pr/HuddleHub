import { QueryClient } from "@tanstack/react-query";

/**
 * Creates a QueryClient with shared default options for the browser session.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: 1,
      },
    },
  });
}
