"use client"

import {
  ArrowLeft,
  FileSpreadsheet,
  LayoutGrid,
  Shield,
  Users,
} from "lucide-react"
import { useEffect, useState } from "react"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Logo } from "@/components/shared/logo"
import { FullPageLoader } from "@/components/layout/loading"
import { NotificationCenter } from "@/components/layout/notification-center"
import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { orgService } from "@/features/org/services/org-service"
import { authClient } from "@/lib/auth-client"
import { useDateTimeInitializer } from "@/lib/datetime-formatter"
import { cn, getMainDomainUrl } from "@/lib/utils"
import { useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { usePathname, useParams } from "next/navigation"
export default function AdminOrgLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const params = useParams()
  const orgSlug = (params.orgSlug as string) || ""
  const { data: auth, isLoading } = useCurrentUser()
  const queryClient = useQueryClient()
  const [orgCheckComplete, setOrgCheckComplete] = useState(false)
  const [checkedKey, setCheckedKey] = useState("")

  useDateTimeInitializer()

  useEffect(() => {
    if (isLoading) return

    if (!auth || !auth.user) {
      const redirectTo = encodeURIComponent(window.location.href)
      window.location.href = getMainDomainUrl(`/login?redirectTo=${redirectTo}`)
      return
    }

    const currentKey = `${orgSlug}:${auth.user.id}`
    if (checkedKey === currentKey && orgCheckComplete) {
      return
    }

    let cancelled = false

    async function syncOrganizationSession() {
      try {
        let orgs: Array<{ id: string; name: string; slug?: string | null }> = []
        try {
          orgs = await orgService.getUserOrganizations()
        } catch (e) {
          console.error(
            "Failed to fetch user orgs via API, falling back to authClient",
            e
          )
          const res = await authClient.organization.list()
          if (res.data) orgs = res.data as typeof orgs
        }

        if (cancelled) return

        const currentOrg = orgs?.find((org) => org.slug === orgSlug)
        if (!currentOrg) {
          window.location.href = getMainDomainUrl("/login")
          return
        }

        try {
          const { data: activeOrg } =
            await authClient.organization.getFullOrganization()
          if (!activeOrg || activeOrg.id !== currentOrg.id) {
            await authClient.organization.setActive({
              organizationId: currentOrg.id,
            })
            await queryClient.invalidateQueries({ queryKey: ["permissions"] })
            await queryClient.invalidateQueries({ queryKey: ["auth"] })
          }
        } catch (e) {
          console.error("Failed active org sync", e)
        }
      } catch (error) {
        console.error("Failed to verify organization access", error)
      } finally {
        if (!cancelled) {
          setCheckedKey(currentKey)
          setOrgCheckComplete(true)
        }
      }
    }

    syncOrganizationSession()

    return () => {
      cancelled = true
    }
  }, [auth, isLoading, orgSlug, checkedKey, orgCheckComplete, queryClient])

  const navItems = [
    {
      label: "Members & Seats",
      path: `/admin/orgs/${orgSlug}/members`,
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: "Roles & Permissions",
      path: `/admin/orgs/${orgSlug}/roles`,
      icon: <Shield className="h-4 w-4" />,
    },
    {
      label: "Audit Logs",
      path: `/admin/orgs/${orgSlug}/audit-logs`,
      icon: <FileSpreadsheet className="h-4 w-4" />,
    },
    {
      label: "Teams",
      path: `/admin/orgs/${orgSlug}/teams`,
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: "Module Subscriptions",
      path: `/admin/orgs/${orgSlug}/apps`,
      icon: <LayoutGrid className="h-4 w-4" />,
    },
  ]

  const [pmUrl, setPmUrl] = useState("#")

  useEffect(() => {
    if (orgSlug) {
      const protocol = window.location.protocol
      const host = window.location.host
      const hostname = window.location.hostname
      const port = host.includes(":") ? `:${host.split(":")[1]}` : ""

      let baseDomain = hostname.replace(/^(app|www)\./, "")
      if (baseDomain === "localhost" || baseDomain === "127.0.0.1") {
        baseDomain = "localhost"
      }

      setPmUrl(`${protocol}//${orgSlug}.pm.${baseDomain}${port}/dashboard`)
    }
  }, [orgSlug])

  const handleReturnToPm = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pmUrl && pmUrl !== "#") {
      e.preventDefault()
      window.location.href = pmUrl
    }
  }

  if (isLoading || !orgCheckComplete) {
    return <FullPageLoader />
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between border-b border-border/50 bg-background/95 px-6 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Logo className="h-7 w-auto" />
            <span className="text-xs font-semibold text-muted-foreground">|</span>
            <span className="text-sm font-bold tracking-tight text-foreground">
              Organization Admin Console
            </span>
            <Badge variant="secondary" className="font-mono text-xs">
              {orgSlug}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <NotificationCenter />
          <Separator
            className="h-4 data-[orientation=vertical]:self-center"
            orientation="vertical"
          />
          <a
            href={pmUrl}
            onClick={handleReturnToPm}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-2 font-medium cursor-pointer"
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to PM Workspace
          </a>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex flex-1">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-border/50 bg-card/40 p-4 space-y-1 shrink-0">
          <p className="text-2xs font-bold tracking-wider text-muted-foreground uppercase px-3 pb-2">
            Organization Administration
          </p>
          {navItems.map((item) => {
            const isActive = pathname === item.path
            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all",
                  isActive
                    ? "bg-primary/10 text-primary hover:bg-primary/15"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            )
          })}
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-background p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
