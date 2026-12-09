"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/components/dashboard/nav-items";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export function NavMenu({ pathname }: { pathname?: string }) {
  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.url}>
          <SidebarMenuButton
            tooltip={item.title}
            isActive={pathname?.startsWith(item.url)}
            render={<Link href={item.url} />}
          >
            <item.icon />
            <span>{item.title}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

export function ActiveNavMenu() {
  return <NavMenu pathname={usePathname()} />;
}
