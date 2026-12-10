"use client";

import { ArrowLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// The top bar of the full-screen pages: Back, then the screen's own content.
export function BuilderHeader({
  onBack,
  children,
}: {
  onBack: () => void;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={onBack}>
        <ArrowLeftIcon />
      </Button>
      {children}
    </header>
  );
}
