import { cn } from "@/lib/utils";
import type { LandingRoot } from "@/types/landing";

const FONTS: Record<LandingRoot["font"], string> = {
  sans: "font-sans",
  serif: "font-serif",
  mono: "font-mono",
};

export function LandingShell({
  root,
  children,
}: {
  root: LandingRoot;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "@container min-h-full flex-1 bg-(--page-bg) text-(--page-text)",
        FONTS[root.font],
      )}
      style={
        {
          "--page-bg": root.background,
          "--page-text": root.text,
          "--accent": root.accentColor,
          backgroundImage:
            "radial-gradient(60rem 28rem at 50% -8rem, color-mix(in oklab, var(--accent) 22%, transparent), transparent)",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
