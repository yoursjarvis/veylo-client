import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

// Public routes that don't require authentication
const publicRoutes = [
  "/login",
  "/signup",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/accept-invite",
  "/no-access",
]

// Module subdomains that form the second level (e.g. pm.veylo.com)
const MODULE_SUBDOMAINS = new Set(["pm", "hrms", "hiring"])

// Main domains that shouldn't be treated as tenant module subdomains
const MAIN_DOMAINS = new Set([
  "localhost",
  "127.0.0.1",
  "veylo.local",
  "veylo.test",
  "veylo.com",
  "www.veylo.com",
  "app.veylo.com",
  "app.veylo.test",
  "app.veylo.local",
  "app.localhost",
  // Module-level domains without an org prefix are not tenant subdomains
  "pm.veylo.com",
  "pm.veylo.local",
  "pm.veylo.test",
  "pm.localhost",
  "hrms.veylo.com",
  "hrms.veylo.local",
  "hrms.veylo.test",
  "hrms.localhost",
  "hiring.veylo.com",
  "hiring.veylo.local",
  "hiring.veylo.test",
  "hiring.localhost",
])

export async function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const { pathname } = request.nextUrl
  const host = request.headers.get("host") || ""
  const hostname = host.split(":")[0]

  // Check session cookie
  const sessionToken =
    request.cookies.get("veylo_session")?.value ||
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value
  const isAuthenticated = !!sessionToken

  const isAuthRoute = publicRoutes.some((route) => pathname.startsWith(route))
  const isMainDomain =
    MAIN_DOMAINS.has(hostname) ||
    hostname.startsWith("app.") ||
    (!hostname.endsWith(".veylo.com") &&
      !hostname.endsWith(".localhost") &&
      !hostname.endsWith(".veylo.local") &&
      !hostname.endsWith(".veylo.test"))

  // 1. Redirect auth routes on subdomains to main domain (e.g. staryu.pm.veylo.com/login -> app.veylo.com/login)
  if (!isMainDomain && isAuthRoute) {
    const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
    const parts = hostname.split(".")
    let mainHost = host

    if (hostname.endsWith(".localhost")) {
      mainHost = `app.localhost${port}`
    } else if (hostname.endsWith(".veylo.local")) {
      mainHost = `app.veylo.local${port}`
    } else if (hostname.endsWith(".veylo.test")) {
      mainHost = `app.veylo.test${port}`
    } else if (hostname.endsWith(".veylo.com")) {
      mainHost = `app.veylo.com${port}`
    } else if (parts.length > 2) {
      const parentDomain = parts.slice(1).join(".")
      mainHost = parentDomain.startsWith("app.") ? `${parentDomain}${port}` : `app.${parentDomain}${port}`
    }

    const targetUrl = new URL(
      `${request.nextUrl.protocol}//${mainHost}${pathname}${request.nextUrl.search}`
    )
    return NextResponse.redirect(targetUrl)
  }

  // 2. Session Expiry / Unauthenticated check on subdomains
  if (!isMainDomain && !isAuthenticated) {
    const currentUrl = encodeURIComponent(request.url)
    const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
    const parts = hostname.split(".")
    let mainHost = host

    if (hostname.endsWith(".localhost")) {
      mainHost = `app.localhost${port}`
    } else if (hostname.endsWith(".veylo.local")) {
      mainHost = `app.veylo.local${port}`
    } else if (hostname.endsWith(".veylo.test")) {
      mainHost = `app.veylo.test${port}`
    } else if (hostname.endsWith(".veylo.com")) {
      mainHost = `app.veylo.com${port}`
    } else if (parts.length > 2) {
      const parentDomain = parts.slice(1).join(".")
      mainHost = parentDomain.startsWith("app.") ? `${parentDomain}${port}` : `app.${parentDomain}${port}`
    }

    const loginUrl = new URL(
      `${request.nextUrl.protocol}//${mainHost}/login?redirectTo=${currentUrl}`
    )
    return NextResponse.redirect(loginUrl)
  }

  // 3. MAIN DOMAIN ROUTING (veylo.com)
  if (isMainDomain) {
    return NextResponse.next()
  }

  // 4. SUBDOMAIN ROUTING (e.g. staryu.pm.veylo.com, staryu.hrms.veylo.com)
  const parts = hostname.split(".")

  let orgSlug: string | null = null
  let targetModule: "pm" | "hrms" | "hiring" | null = null

  // Multi-level subdomain detection:
  //   staryu.pm.veylo.com  -> parts = ["staryu", "pm", "veylo", "com"]
  //   staryu.pm.localhost   -> parts = ["staryu", "pm", "localhost"]
  //   staryu.veylo.com      -> parts = ["staryu", "veylo", "com"] (no module)
  //   staryu.localhost       -> parts = ["staryu", "localhost"] (no module)
  //
  // We check if parts[1] is a known module subdomain to determine the format.
  if (parts.length >= 3 && MODULE_SUBDOMAINS.has(parts[1])) {
    // Format: orgSlug.module.baseDomain (e.g. staryu.pm.veylo.com or staryu.pm.localhost)
    orgSlug = parts[0]
    targetModule = parts[1] as "pm" | "hrms" | "hiring"
  } else {
    // No module level — just org subdomain (e.g. staryu.veylo.com)
    orgSlug = parts[0]
  }

  // Check if org slug is valid
  if (orgSlug) {
    const envApiUrl = process.env.NEXT_PUBLIC_API_URL || "https://veylo.com:4000/api/v1"
    const devFallback = process.env.NODE_ENV === "development" ? "http://localhost:4000/api/v1" : envApiUrl
    const backendBase = process.env.INTERNAL_API_URL || devFallback
    const apiUrl = `${backendBase.replace(/\/$/, "")}/org/public/validate-slug/${encodeURIComponent(orgSlug)}`

    try {
      // NOTE: Next.js edge uses un-patched node fetch, so we might need agent for local https
      const res = await fetch(apiUrl, { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as { valid?: boolean }
        if (data && data.valid === false) {
          // Invalid org slug: redirect to main domain login
          let redirectTargetHost = "app.veylo.com"
          if (hostname.endsWith("localhost")) {
            redirectTargetHost = "app.localhost"
          } else if (hostname.endsWith("veylo.local")) {
            redirectTargetHost = "app.veylo.local"
          } else if (hostname.endsWith("veylo.test")) {
            redirectTargetHost = "app.veylo.test"
          } else if (hostname.endsWith("veylo.com")) {
            redirectTargetHost = "app.veylo.com"
          }

          const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
          const redirectUrl = new URL(`${request.nextUrl.protocol}//${redirectTargetHost}${port}/login`)

          return NextResponse.redirect(redirectUrl)
        }
      }
    } catch (error) {
      console.error("Proxy organization validation failed:", error)
    }
  }

  // Intercept access to /admin on subdomains -> Redirect to org admin console on app.veylo.com
  if (pathname.startsWith("/admin") && orgSlug) {
    const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
    let mainHost = host

    if (hostname.endsWith(".localhost")) {
      mainHost = `app.localhost${port}`
    } else if (hostname.endsWith(".veylo.local")) {
      mainHost = `app.veylo.local${port}`
    } else if (hostname.endsWith(".veylo.test")) {
      mainHost = `app.veylo.test${port}`
    } else if (hostname.endsWith(".veylo.com")) {
      mainHost = `app.veylo.com${port}`
    } else if (parts.length > 2) {
      const parentDomain = parts.slice(1).join(".")
      mainHost = parentDomain.startsWith("app.") ? `${parentDomain}${port}` : `app.${parentDomain}${port}`
    }

    const targetPath =
      pathname === "/admin" || pathname === "/admin/"
        ? `/admin/orgs/${orgSlug}/members`
        : pathname
    const adminRedirect = new URL(
      `${url.protocol}//${mainHost}${targetPath}`,
      request.url
    )
    return NextResponse.redirect(adminRedirect)
  }

  // Internal rewrite to target module workspace for module root
  if (targetModule && !isAuthRoute) {
    if (pathname === "/") {
      url.pathname = `/_modules/${targetModule}`
      const response = NextResponse.rewrite(url)
      if (orgSlug) response.headers.set("x-tenant-slug", orgSlug)
      return response
    }
  }

  const response = NextResponse.next()
  if (orgSlug) response.headers.set("x-tenant-slug", orgSlug)
  return response
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
