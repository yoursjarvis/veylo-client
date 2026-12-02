"use client"

import { footerNavLinks, getNavGroups } from "@/components/layout/app-shared"
import { LatestChange } from "@/components/layout/latest-change"
import { NavGroup } from "@/components/layout/nav-group"
import { Logo, LogoIcon } from "@/components/shared/logo"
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
import { cn, getMainDomainUrl } from "@/lib/utils"
import { AnimatePresence, motion } from "motion/react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { usePermissions } from "@/hooks/use-permissions"
import { axiosInstance } from "@/lib/axios"
import { useQuery } from "@tanstack/react-query"

import { useEffect, useState } from "react"

export function AppSidebar() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const pathname = usePathname()
  const { state } = useSidebar()
  const { hasPermission } = usePermissions()
  const isOwnerOrAdmin = hasPermission("member:read")
  const canReadProjects = hasPermission("project:read")
  const canReadRoles = hasPermission("role:read")
  const canViewAdminKpi = hasPermission("kpi:view-admin")
  const canViewMemberKpi = hasPermission("kpi:view-member")
  const canReadTasks = hasPermission("task:read")
  const canReadPortfolio = hasPermission("portfolio:read")
  const canReadOkrs = hasPermission("goal-okrs:read")
  const canReadWorkspaces = false
  const canReadAuditLogs = hasPermission("audit-log:read")

  const { data: projects = [] } = useQuery<any[]>({
    queryKey: ["projects"],
    queryFn: async () => {
      const response = await axiosInstance.get("/projects")
      return response.data.data || []
    },
    enabled: canReadProjects,
  })

  const isCollapsed = state === "collapsed"

  const navGroups = getNavGroups(
    "",
    false,
    {
      canReadProjects,
      isOwnerOrAdmin,
      canReadRoles,
      canViewAdminKpi,
      canViewMemberKpi,
      canReadTasks,
      canReadPortfolio,
      canReadOkrs,
      canReadWorkspaces,
      canReadAuditLogs,
    },
    true,
    projects
  )

  return (
    <Sidebar
      className={cn("*:data-[slot=sidebar-inner]:bg-card")}
      collapsible="icon"
      variant="sidebar"
    >
      <SidebarHeader className="h-14 justify-center border-b border-border/50 px-4 group-data-[collapsible=icon]:px-0">
        <div className="flex items-center gap-2 overflow-hidden group-data-[collapsible=icon]:justify-center">
          <AnimatePresence mode="wait" initial={false}>
            {isCollapsed ? (
              <motion.div
                key="collapsed-logo"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15, ease: "easeInOut" }}
                className="flex h-8 w-8 items-center justify-center text-foreground"
              >
                <LogoIcon className="h-8 w-8" />
              </motion.div>
            ) : (
              <motion.div
                key="expanded-logo"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15, ease: "easeInOut" }}
                className="flex h-8 w-auto items-center text-foreground"
              >
                <Logo className="h-8 w-auto" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group, index) => (
          <NavGroup key={`sidebar-group-${index}`} {...group} />
        ))}
      </SidebarContent>
      <SidebarFooter className="gap-0 p-0">
        <LatestChange />
        <SidebarMenu className="border-t border-border/50 p-2">
          {footerNavLinks.map((item) => {
            const isGoToAdmin = item.title === "Go To Admin"
            const hostname =
              mounted && typeof window !== "undefined"
                ? window.location.hostname
                : ""
            // In multi-level subdomain format (staryu.pm.veylo.com),
            // the org slug is always the first part
            const orgSlug = hostname.split(".")[0] || ""

            const adminUrl = getMainDomainUrl(
              orgSlug ? `/admin/orgs/${orgSlug}/members` : "/admin"
            )

            const handleAdminClick = (
              e: React.MouseEvent<HTMLAnchorElement>
            ) => {
              if (e.ctrlKey || e.metaKey || e.button === 1) {
                return
              }
              e.preventDefault()
              window.location.href = adminUrl
            }

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  isActive={!!(item.path && pathname.startsWith(item.path))}
                  size="sm"
                  tooltip={item.title}
                  render={
                    isGoToAdmin ? (
                      <a href={adminUrl} onClick={handleAdminClick} />
                    ) : (
                      <Link href={item.path || "#"} />
                    )
                  }
                >
                  {item.icon}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          })}
        </SidebarMenu>
        <div className="px-4 pt-4 pb-2 transition-opacity group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:opacity-0">
          <p className="text-2xs text-nowrap text-muted-foreground">
            © {new Date().getFullYear()} {process.env.NEXT_PUBLIC_APP_NAME} LLC
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}
