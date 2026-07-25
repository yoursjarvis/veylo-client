"use client"

import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { AppShell } from "@/components/layout/app-shell"
import { FullPageLoader } from "@/components/layout/loading"
import { useEffect, useState } from "react"
import { authClient } from "@/lib/auth-client"
import { useDateTimeInitializer } from "@/lib/datetime-formatter"
import { usePathname } from "next/navigation"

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

  if (parts.length > 2) {
    baseDomain = parts.slice(-2).join(".") + port
  } else if (parts.length === 2 && parts[1] === "localhost") {
    baseDomain = `localhost${port}`
  }

  return `${protocol}//${baseDomain}${pathname}`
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

  const isMainDomain =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "veylo.test" ||
    hostname === "veylo.local" ||
    hostname === "veylo.com" ||
    hostname === "www.veylo.com"

  let baseDomain = hostname
  if (!isMainDomain) {
    const parts = hostname.split(".")
    if (parts.length > 2) {
      baseDomain = parts.slice(-2).join(".")
    } else if (parts.length === 2 && parts[1] === "localhost") {
      baseDomain = "localhost"
    }
  }

  const rawSubdomain = hostname.split(".")[0]
  let currentSuffix = moduleSuffix
  if (rawSubdomain.endsWith("-pm")) currentSuffix = "pm"
  else if (rawSubdomain.endsWith("-hrms")) currentSuffix = "hrms"
  else if (rawSubdomain.endsWith("-hiring")) currentSuffix = "hiring"

  const targetSubdomain =
    slug.endsWith("-pm") || slug.endsWith("-hrms") || slug.endsWith("-hiring")
      ? slug
      : `${slug}-${currentSuffix}`

  return `${protocol}//${targetSubdomain}.${baseDomain}${port}${pathname}`
}

export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { data: auth, isLoading } = useCurrentUser()
  const [orgCheckComplete, setOrgCheckComplete] = useState(false)
  const pathname = usePathname()
  useDateTimeInitializer()

  useEffect(() => {
    async function checkOrganization() {
      if (isLoading) return

      // Auth protection: If not logged in, redirect to login page
      if (!auth || !auth.user) {
        window.location.href = getMainDomainUrl("/login")
        return
      }

      try {
        const { data: orgs } = await authClient.organization.list()
        const hostname = window.location.hostname
        const currentPath = window.location.pathname
        const isMainDomain =
          hostname === "localhost" ||
          hostname === "127.0.0.1" ||
          hostname.startsWith("app.") ||
          hostname === "veylo.test" ||
          hostname === "veylo.local" ||
          hostname === "veylo.com" ||
          hostname === "www.veylo.com"

        const hasOrgs = orgs && orgs.length > 0

        if (isMainDomain) {
          if (
            currentPath.startsWith("/admin") ||
            currentPath.startsWith("/apps") ||
            currentPath.startsWith("/no-access")
          ) {
            // Main domain routes must stay on main domain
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
          // We are on a subdomain (e.g. staryu.veylo.com)
          const rawSubdomain = hostname.split(".")[0]
          const subdomain = rawSubdomain
            .replace(/-pm$/, "")
            .replace(/-hrms$/, "")
            .replace(/-hiring$/, "")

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
              currentOrg.slug,
              "/dashboard"
            )
            return
          }

          // Active organization check
          const { data: activeOrg } =
            await authClient.organization.getFullOrganization()
          if (!activeOrg || activeOrg.id !== currentOrg.id) {
            await authClient.organization.setActive({
              organizationId: currentOrg.id,
            })
          }
        }
      } catch (error) {
        console.error("Failed to check organizations", error)
      } finally {
        setOrgCheckComplete(true)
      }
    }

    checkOrganization()
  }, [auth, isLoading])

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
