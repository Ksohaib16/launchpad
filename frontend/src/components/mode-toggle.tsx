"use client";

import { MoonStarIcon, SunMediumIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <MoonStarIcon className="dark:hidden" />
      <SunMediumIcon className="hidden dark:block" />
    </Button>
  );
}
