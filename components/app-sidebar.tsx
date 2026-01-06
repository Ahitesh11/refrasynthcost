"use client"

import { LayoutDashboard, FileText, ClipboardList, Package, LogOut, ChevronLeft } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useAuth } from "@/components/auth-provider"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"

export function AppSidebar() {
  const { role, logout } = useAuth()
  const pathname = usePathname()
  const { state, toggleSidebar, isMobile } = useSidebar()

  if (!role) return null

  const menuItems = [
    {
      title: "Production Form",
      icon: ClipboardList,
      url: "/",
      roles: ["admin", "user"],
    },
    {
      title: "Dashboard",
      icon: LayoutDashboard,
      url: "/dashboard",
      roles: ["admin"],
    },
    {
      title: "Reports",
      icon: FileText,
      url: "/reports",
      roles: ["admin"],
    },
  ]

  const visibleItems = menuItems.filter((item) => item.roles.includes(role))

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border bg-sidebar z-50 transition-all duration-300">
      <SidebarHeader className="h-20 flex items-center justify-between px-4 border-b border-sidebar-border/50 overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="bg-primary/20 p-2 rounded-xl text-primary flex-shrink-0">
            <Package className="w-5 h-5" />
          </div>
          {state === "expanded" && (
            <div className="flex flex-col animate-in fade-in slide-in-from-left-2 duration-300">
              <span className="font-bold text-lg tracking-tight whitespace-nowrap">Refrasynth</span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest opacity-80">
                Cost Sheet
              </span>
            </div>
          )}
        </div>
        {state === "expanded" && !isMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8 rounded-full hover:bg-accent text-muted-foreground"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
        )}
      </SidebarHeader>

      <SidebarContent className="px-2 py-6">
        <SidebarMenu className="gap-2">
          {visibleItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.url}
                tooltip={item.title}
                className={cn(
                  "h-12 px-4 rounded-xl transition-all duration-200 group relative",
                  pathname === item.url
                    ? "bg-primary text-primary-foreground font-semibold shadow-md"
                    : "hover:bg-accent hover:text-accent-foreground text-muted-foreground",
                )}
              >
                <Link href={item.url} className="flex items-center gap-4">
                  <item.icon
                    className={cn(
                      "w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110",
                      pathname === item.url ? "text-primary-foreground" : "text-muted-foreground",
                    )}
                  />
                  {state === "expanded" && (
                    <span className="truncate animate-in fade-in duration-300">{item.title}</span>
                  )}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border/50">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={logout}
              className="h-11 px-3 rounded-lg hover:bg-destructive/5 hover:text-destructive text-muted-foreground transition-colors"
            >
              <LogOut className="w-4 h-4 flex-shrink-0" />
              {state === "expanded" && <span className="ml-3 animate-in fade-in duration-300">Sign Out</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}