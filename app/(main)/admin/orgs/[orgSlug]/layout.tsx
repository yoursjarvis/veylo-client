"use client"

import { useEffect, useState } from "react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Logo, LogoIcon } from "@/components/shared/logo"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { usePathname, useParams } from "next/navigation"
import {
  UserMultipleIcon,
  SecurityLockIcon,
  FileDatabaseIcon,
  UserGroupIcon,
  Grid02Icon,
  ArrowLeft01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export default function AdminOrgLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const params = useParams()
  const orgSlug = (params.orgSlug as string) || ""

  const navItems = [
    {
      label: "Members & Seats",
      path: `/admin/orgs/${orgSlug}/members`,
      icon: <HugeiconsIcon icon={UserMultipleIcon} className="h-4 w-4" />,
    },
    {
      label: "Roles & Permissions",
      path: `/admin/orgs/${orgSlug}/roles`,
      icon: <HugeiconsIcon icon={SecurityLockIcon} className="h-4 w-4" />,
    },
    {
      label: "Audit Logs",
      path: `/admin/orgs/${orgSlug}/audit-logs`,
      icon: <HugeiconsIcon icon={FileDatabaseIcon} className="h-4 w-4" />,
    },
    {
      label: "Teams",
      path: `/admin/orgs/${orgSlug}/teams`,
      icon: <HugeiconsIcon icon={UserGroupIcon} className="h-4 w-4" />,
    },
    {
      label: "Module Subscriptions",
      path: `/admin/orgs/${orgSlug}/apps`,
      icon: <HugeiconsIcon icon={Grid02Icon} className="h-4 w-4" />,
    },
  ]

  const [pmUrl, setPmUrl] = useState("#")

  useEffect(() => {
    if (orgSlug) {
      const protocol = window.location.protocol
      const host = window.location.host
      const hostname = window.location.hostname
      const port = host.includes(":") ? `:${host.split(":")[1]}` : ""

      let baseDomain = hostname.replace(/^app\./, "")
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
          <a
            href={pmUrl}
            onClick={handleReturnToPm}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "gap-2 font-medium cursor-pointer"
            )}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="h-3.5 w-3.5" />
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
