"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { StatusPage } from "@/components/status-page";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";

function describe(error: unknown) {
  // A bad or unknown id in the URL comes back from the API as a 4xx.
  if (error instanceof ApiError && error.status < 500) {
    return "It doesn't exist, or it belongs to another organization.";
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}

// Errors thrown by any page land here: an event or page that doesn't exist or
// belongs to another organization, a locked page, or a failed request.
export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // Failed queries must be reset before the page renders again.
  const { reset } = useQueryErrorResetBoundary();

  return (
    <StatusPage title="This page isn't available" description={describe(error)}>
      <Button
        variant="outline"
        onClick={() => {
          reset();
          retry();
        }}
      >
        Try again
      </Button>
    </StatusPage>
  );
}
