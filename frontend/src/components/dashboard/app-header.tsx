"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { navItems } from "@/components/dashboard/nav-items";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useMe } from "@/hooks/use-auth";

export function AppHeader() {
  const { data: user } = useMe();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-6">
      <SidebarTrigger className="-ml-1 md:hidden" />
      <Separator
        orientation="vertical"
        className="mr-2 data-[orientation=vertical]:h-4 md:hidden"
      />
      <div className="flex items-center gap-2 text-sm">
        {user && <span className="text-muted-foreground">{user.name}</span>}
        <Suspense fallback={null}>
          <PageName />
        </Suspense>
      </div>
    </header>
  );
}

function PageName() {
  const pathname = usePathname();
  const page = navItems.find((item) => pathname.startsWith(item.url))?.title;

  if (!page) {
    return null;
  }
  return (
    <>
      <span className="text-muted-foreground">/</span>
      <span className="font-medium">{page}</span>
    </>
  );
}
