"use client";

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { loginPath } from "@/lib/login-redirect";

function isUnauthorized(error: Error) {
  return error instanceof ApiError && error.status === 401;
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [queryClient] = useState(() => {
    const queryCache = new QueryCache({
      onError: (error) => {
        if (isUnauthorized(error)) {
          queryCache.clear();
          router.replace(loginPath(window.location.pathname));
        }
      },
    });
    return new QueryClient({
      queryCache,
      defaultOptions: {
        queries: {
          // A load that fails with nothing to show goes to app/error.tsx.
          // 401s are left out: the cache above sends those to login.
          throwOnError: (error, query) =>
            !isUnauthorized(error) && query.state.data === undefined,
          retry: (failureCount, error) =>
            !(error instanceof ApiError && error.status < 500) &&
            failureCount < 3,
        },
      },
    });
  });

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
