"use client";

import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { useDeletePage } from "@/hooks/use-pages";
import type { SavedPage } from "@/types/landing";

// The server refuses to delete the live page of a published event.
export function DeletePageButton({
  page,
  className,
}: {
  page: SavedPage;
  className?: string;
}) {
  const deletePage = useDeletePage();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Delete ${page.name}`}
        className={className}
        onClick={() => setConfirming(true)}
      >
        <Trash2Icon />
      </Button>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${page.name}?`}
        description="This can't be undone."
        confirmLabel="Delete"
        pending={deletePage.isPending}
        onConfirm={() => deletePage.mutate(page.id)}
      />
    </>
  );
}
