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

  // 1. Session Expiry / Unauthenticated check on subdomains
  if (!isMainDomain && !isAuthenticated && !isAuthRoute) {
    const currentUrl = encodeURIComponent(request.url)
    const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
    const parts = hostname.split(".")
    let mainHost = host

    if (parts.length > 2) {
      const parentDomain = parts.slice(1).join(".")
      mainHost = parentDomain.startsWith("app.") ? `${parentDomain}${port}` : `app.${parentDomain}${port}`
    } else if (parts.length === 2 && parts[1] === "localhost") {
      mainHost = `app.localhost${port}`
    } else if (parts.length === 2 && (parts[1] === "test" || parts[1] === "local")) {
      mainHost = `app.veylo.${parts[1]}${port}`
    }

    const loginUrl = new URL(
      `${request.nextUrl.protocol}//${mainHost}/login?redirectTo=${currentUrl}`
    )
    return NextResponse.redirect(loginUrl)
  }

  // 2. MAIN DOMAIN ROUTING (veylo.com)
  if (isMainDomain) {
    return NextResponse.next()
  }

  // 3. SUBDOMAIN ROUTING (e.g. staryu-pm.veylo.com, staryu-hrms.veylo.com)
  const parts = hostname.split(".")
  const rawSubdomain = parts[0]

  let orgSlug: string | null = null
  let targetModule: "pm" | "hrms" | "hiring" | null = null

  if (rawSubdomain.endsWith("-pm")) {
    orgSlug = rawSubdomain.replace("-pm", "")
    targetModule = "pm"
  } else if (rawSubdomain.endsWith("-hrms")) {
    orgSlug = rawSubdomain.replace("-hrms", "")
    targetModule = "hrms"
  } else if (rawSubdomain.endsWith("-hiring")) {
    orgSlug = rawSubdomain.replace("-hiring", "")
    targetModule = "hiring"
  } else {
    orgSlug = rawSubdomain
  }

  // Intercept access to /admin on subdomains -> Redirect to org admin console on app.veylo.com
  if (pathname.startsWith("/admin") && orgSlug) {
    const port = host.includes(":") ? `:${host.split(":")[1]}` : ""
    let mainHost = host
    if (parts.length > 2) {
      const parentDomain = parts.slice(1).join(".")
      mainHost = parentDomain.startsWith("app.") ? `${parentDomain}${port}` : `app.${parentDomain}${port}`
    } else if (parts.length === 2 && parts[1] === "localhost") {
      mainHost = `app.localhost${port}`
    } else if (parts.length === 2 && (parts[1] === "test" || parts[1] === "local")) {
      mainHost = `app.veylo.${parts[1]}${port}`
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
