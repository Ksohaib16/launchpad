"use client";

import { usePathname } from "next/navigation";
import { navItems } from "@/components/dashboard/nav-items";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useMe } from "@/hooks/use-auth";

export function AppHeader() {
  const pathname = usePathname();
  const { data: user } = useMe();
  const page = navItems.find((item) => pathname.startsWith(item.url))?.title;

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-6">
      <SidebarTrigger className="-ml-1 md:hidden" />
      <Separator
        orientation="vertical"
        className="mr-2 data-[orientation=vertical]:h-4 md:hidden"
      />
      <div className="flex items-center gap-2 text-sm">
        {user && <span className="text-muted-foreground">{user.name}</span>}
        {user && page && <span className="text-muted-foreground">/</span>}
        {page && <span className="font-medium">{page}</span>}
      </div>
    </header>
  );
}
