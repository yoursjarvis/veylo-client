import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getThumbUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (url.startsWith("blob:")) return url

  if (url.includes("/storage/")) {
    const parts = url.split("/storage/")
    const base = parts[0]
    const rest = parts[1]
    const pathParts = rest.split("/")
    if (pathParts.length >= 3) {
      const modelType = pathParts[0]
      const collectionName = pathParts[1]
      const fileName = pathParts.slice(2).join("/")
      return `${base}/storage/${modelType}/${collectionName}/conversions/thumb-${fileName}`
    }
  }
  return url
}

export function getMainDomainUrl(pathname: string): string {
  if (typeof window === "undefined") return pathname

  const protocol = window.location.protocol
  const host = window.location.host
  const hostname = window.location.hostname

  const isMainDomain =
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.startsWith("app.") ||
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

  if (hostname.endsWith(".localhost") || hostname === "localhost" || hostname === "127.0.0.1") {
    baseDomain = `app.localhost${port}`
  } else if (hostname.endsWith(".veylo.local") || hostname === "veylo.local") {
    baseDomain = `app.veylo.local${port}`
  } else if (hostname.endsWith(".veylo.test") || hostname === "veylo.test") {
    baseDomain = `app.veylo.test${port}`
  } else if (hostname.endsWith(".veylo.com") || hostname === "veylo.com") {
    baseDomain = `app.veylo.com${port}`
  } else if (parts.length > 2) {
    const parentDomain = parts.slice(-2).join(".")
    baseDomain = `app.${parentDomain}${port}`
  } else {
    baseDomain = `app.${hostname}${port}`
  }

  return `${protocol}//${baseDomain}${pathname}`
}
