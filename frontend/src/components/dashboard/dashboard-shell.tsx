"use client";

import { useState } from "react";
import { AppHeader } from "@/components/dashboard/app-header";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <SidebarProvider open={pinned || hovered} onOpenChange={setPinned}>
      <AppSidebar onHoverChange={setHovered} />
      <SidebarInset className="h-svh overflow-hidden border md:m-3 md:ml-0 md:h-[calc(100svh-(--spacing(6)))] md:rounded-2xl">
        <AppHeader />
        <div className="flex flex-1 flex-col overflow-y-auto p-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
