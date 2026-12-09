"use client";

import { LogOutIcon, MoonStarIcon, SunMediumIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { navItems } from "@/components/dashboard/nav-items";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLogout, useMe } from "@/hooks/use-auth";

export function AppSidebar({
  onHoverChange,
}: {
  onHoverChange: (hovered: boolean) => void;
}) {
  const pathname = usePathname();
  const { data: user } = useMe();
  const logout = useLogout();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
    >
      <SidebarHeader className="mt-1 h-14 flex-row items-center gap-2.5 px-2 py-0">
        <Avatar className="size-8 shrink-0 rounded-lg">
          {user?.logoUrl && <AvatarImage src={user.logoUrl} alt="" />}
          <AvatarFallback className="rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            {user?.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.email}
          </p>
        </div>
      </SidebarHeader>
      <SidebarContent className="gap-0 overflow-x-hidden">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    tooltip={item.title}
                    isActive={pathname.startsWith(item.url)}
                    render={<Link href={item.url} />}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu className="flex-row items-center gap-1 group-data-[collapsible=icon]:flex-col-reverse">
          <SidebarMenuItem className="flex-1 group-data-[collapsible=icon]:w-full">
            <SidebarMenuButton
              tooltip="Log out"
              onClick={() => logout.mutate()}
            >
              <LogOutIcon />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Toggle theme"
              className="w-8 shrink-0 justify-center"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              <MoonStarIcon className="dark:hidden" />
              <SunMediumIcon className="hidden dark:block" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
