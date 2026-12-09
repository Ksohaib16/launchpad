"use client";

import {
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";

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
          router.replace("/login");
        }
      },
    });
    return new QueryClient({
      queryCache,
      defaultOptions: {
        queries: {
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
