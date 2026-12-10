"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function EventNav() {
  const { id } = useParams<{ id: string }>();
  const pathname = usePathname();
  const links = [
    { href: `/events/${id}`, label: "Overview" },
    { href: `/events/${id}/participants`, label: "Participants" },
  ];

  return (
    <nav className="flex gap-1 border-b">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "-mb-px border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
            "aria-[current=page]:border-primary aria-[current=page]:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
