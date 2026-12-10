"use client";

import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

// Layout blocks (Section, Row, Grid, Column) tell the blocks inside them that
// they are nested.
export const InsideLayout = createContext(false);

// The box of a Row, Grid or Column. Placed straight on the page it gets a
// centred column of its own; inside another layout block it doesn't, because
// that block already places it. A Column passes Puck's drag ref, since it
// renders without Puck's wrapper.
export function LayoutBox({
  ref,
  className,
  style,
  children,
}: {
  ref?: React.Ref<HTMLDivElement>;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const nested = useContext(InsideLayout);

  return (
    <div
      ref={ref}
      className={cn(!nested && "mx-auto w-full max-w-4xl px-6 py-8", className)}
      style={style}
    >
      <InsideLayout value>{children}</InsideLayout>
    </div>
  );
}
