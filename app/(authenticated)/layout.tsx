"use client"

import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { AppShell } from "@/components/layout/app-shell"
import { FullPageLoader } from "@/components/layout/loading"
import { useEffect, useState } from "react"
import { authClient } from "@/lib/auth-client"
import { orgService } from "@/features/org/services/org-service"
import { useDateTimeInitializer } from "@/lib/datetime-formatter"
import { usePathname } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"

function getMainDomainUrl(pathname: string) {
  const protocol = window.location.protocol
  const host = window.location.host
  const hostname = window.location.hostname

  const isMainDomain =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "veylo.test" ||
    hostname === "veylo.local" ||
    hostname === "veylo.com" ||
    hostname === "www.veylo.com"

  if (isMainDomain) {
    return `${protocol}//${host}${pathname}`
  }

  const parts = hostname.split(".")
  const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
  let baseDomain = host

  // Derive the base domain by matching known TLDs
  if (hostname.endsWith(".localhost") || hostname === "localhost" || hostname === "127.0.0.1") {
    baseDomain = `localhost${port}`
  } else if (hostname.endsWith(".veylo.local") || hostname === "veylo.local") {
    baseDomain = `veylo.local${port}`
  } else if (hostname.endsWith(".veylo.test") || hostname === "veylo.test") {
    baseDomain = `veylo.test${port}`
  } else if (hostname.endsWith(".veylo.com") || hostname === "veylo.com") {
    baseDomain = `veylo.com${port}`
  } else if (parts.length > 2) {
    baseDomain = parts.slice(-2).join(".") + port
  }

  return `${protocol}//app.${baseDomain}${pathname}`
}

function getSubdomainUrl(
  slug: string,
  pathname: string,
  moduleSuffix: string = "pm"
) {
  const protocol = window.location.protocol
  const host = window.location.host
  const hostname = window.location.hostname
  const port = host.includes(":") ? `:${host.split(":")[1]}` : ""

  const MODULE_SUBDOMAINS = new Set(["pm", "hrms", "hiring"])

  const isMainDomain =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "veylo.test" ||
    hostname === "veylo.local" ||
    hostname === "veylo.com" ||
    hostname === "www.veylo.com"

  // Derive the base domain
  let baseDomain = hostname
  if (!isMainDomain) {
    if (hostname.endsWith(".localhost") || hostname === "localhost") {
      baseDomain = "localhost"
    } else if (hostname.endsWith(".veylo.local")) {
      baseDomain = "veylo.local"
    } else if (hostname.endsWith(".veylo.test")) {
      baseDomain = "veylo.test"
    } else if (hostname.endsWith(".veylo.com")) {
      baseDomain = "veylo.com"
    } else {
      const parts = hostname.split(".")
      if (parts.length > 2) {
        baseDomain = parts.slice(-2).join(".")
      }
    }
  }

  // Detect current module from multi-level subdomain (e.g. staryu.pm.veylo.com)
  const parts = hostname.split(".")
  let currentModule = moduleSuffix
  if (parts.length >= 3 && MODULE_SUBDOMAINS.has(parts[1])) {
    currentModule = parts[1]
  }

  // Build multi-level subdomain URL: slug.module.baseDomain
  return `${protocol}//${slug}.${currentModule}.${baseDomain}${port}${pathname}`
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: auth, isLoading } = useCurrentUser()
  const [orgCheckComplete, setOrgCheckComplete] = useState(false)
  const pathname = usePathname()
  const queryClient = useQueryClient()
  useDateTimeInitializer()

  const [checkedKey, setCheckedKey] = useState("")

  useEffect(() => {
    if (isLoading) return

    // Auth protection: If not logged in, redirect to login page
    if (!auth || !auth.user) {
      window.location.href = getMainDomainUrl("/login")
      return
    }

    const hostname = window.location.hostname
    const currentPath = window.location.pathname
    const currentKey = `${hostname}:${currentPath}:${auth.user.id}`

    if (checkedKey === currentKey && orgCheckComplete) {
      return
    }

    async function checkOrganization() {
      try {
        let orgs: Array<{ id: string; name: string; slug?: string | null; logo?: string | null; ownerId?: string | null }> = []
        try {
          orgs = await orgService.getUserOrganizations()
        } catch (e) {
          console.error("Failed to fetch user orgs via API, falling back to authClient", e)
          const res = await authClient.organization.list()
          if (res.data) orgs = res.data as typeof orgs
        }

        const isMainDomain =
          hostname === "localhost" ||
          hostname === "127.0.0.1" ||
          hostname.startsWith("app.") ||
          hostname === "veylo.test" ||
          hostname === "veylo.local" ||
          hostname === "veylo.com" ||
          hostname === "www.veylo.com"

        const hasOrgs = Array.isArray(orgs) && orgs.length > 0

        if (isMainDomain) {
          if (
            currentPath.startsWith("/admin") ||
            currentPath.startsWith("/apps") ||
            currentPath.startsWith("/no-access")
          ) {
            // Main domain routes must stay on main domain
            setCheckedKey(currentKey)
            setOrgCheckComplete(true)
            return
          }

          if (!hasOrgs) {
            // First-time org owner: must set up an organization
            if (currentPath !== "/org-setup") {
              window.location.href = getMainDomainUrl("/org-setup")
              return
            }
          } else {
            // Existing org member: only first-time org owners can see /org-setup
            if (currentPath === "/org-setup") {
              const firstOrg = orgs[0]
              if (firstOrg?.slug) {
                window.location.href = getSubdomainUrl(
                  firstOrg.slug,
                  "/dashboard"
                )
                return
              }
            } else {
              // Redirect main domain root/non-admin access to first org subdomain
              const firstOrg = orgs[0]
              if (firstOrg?.slug) {
                window.location.href = getSubdomainUrl(
                  firstOrg.slug,
                  currentPath === "/" ? "/dashboard" : currentPath
                )
                return
              }
            }
          }
        } else {
          // We are on a subdomain (e.g. staryu.pm.veylo.com)
          const parts = hostname.split(".")
          // In multi-level format, orgSlug is always parts[0]
          const subdomain = parts[0]

          const currentOrg = orgs?.find((org) => org.slug === subdomain)

          if (!currentOrg) {
            // Subdomain organization is not in DB or user does not belong to it.
            // Redirect to login page as requested.
            window.location.href = getMainDomainUrl("/login")
            return
          }

          if (currentPath === "/org-setup") {
            // Existing org owner should not see org-setup
            window.location.href = getSubdomainUrl(
              currentOrg.slug || "",
              "/dashboard"
            )
            return
          }

          // Active organization check
          try {
            const { data: activeOrg } =
              await authClient.organization.getFullOrganization()
            if (!activeOrg || activeOrg.id !== currentOrg.id) {
              await authClient.organization.setActive({
                organizationId: currentOrg.id,
              })
              await queryClient.invalidateQueries({ queryKey: ["permissions"] })
            }
          } catch (e) {
            console.error("Failed active org check", e)
          }
        }
      } catch (error) {
        console.error("Failed to check organizations", error)
      } finally {
        setCheckedKey(currentKey)
        setOrgCheckComplete(true)
      }
    }

    checkOrganization()
  }, [auth?.user?.id, checkedKey, isLoading, orgCheckComplete, queryClient])

  const isOrgSetupPage = pathname === "/org-setup"

  return isOrgSetupPage ? (
    isLoading || !orgCheckComplete ? (
      <FullPageLoader />
    ) : (
      children
    )
  ) : (
    <AppShell>
      {isLoading || !orgCheckComplete ? <FullPageLoader /> : children}
    </AppShell>
  )
}
