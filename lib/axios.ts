import axios from "axios"
import { toast } from "sonner"

const getApiBaseURL = () => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "") + "/"
  }
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname
    if (hostname.includes("veylo.com")) {
      return `${window.location.protocol}//api.veylo.com:4000/api/v1/`
    }
    if (hostname.includes("veylo.local")) {
      return `${window.location.protocol}//api.veylo.local:4000/api/v1/`
    }
  }
  return "/api/v1/"
}

export const axiosInstance = axios.create({
  baseURL: getApiBaseURL(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

// Top-level microservice route prefixes matching backend modular architecture
const SERVICE_PREFIXES = [
  "pm",
  "auth",
  "admin",
  "hrms",
  "hiring",
  "media",
  "org",
  "rbac",
  "search",
]

// Request interceptor to ensure all PM endpoints are microservice-routed (/pm/...)
axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname
    const parts = hostname.split(".")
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
    if (!MAIN_DOMAINS.has(hostname) && !hostname.startsWith("app.")) {
      const orgSlug = parts[0]
      if (orgSlug) {
        config.headers.set("x-tenant-slug", orgSlug)
      }
    } else {
      const adminOrgMatch = window.location.pathname.match(/\/admin\/orgs\/([^/]+)/)
      if (adminOrgMatch && adminOrgMatch[1]) {
        config.headers.set("x-tenant-slug", adminOrgMatch[1])
      }
    }

    if (typeof document !== "undefined") {
      const match = document.cookie.match(/(?:__Secure-)?better-auth\.session_token=([^;]+)/)
      if (match && match[1]) {
        let val = match[1].trim()
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1)
        if (val.startsWith("s%3A") || val.startsWith("s:")) val = val.replace(/^s%3A|^s:/, "")
        try {
          val = decodeURIComponent(val)
        } catch {}
        const token = val.split(".")[0]
        if (token && !config.headers.get("Authorization") && !config.headers.get("authorization")) {
          config.headers.set("Authorization", `Bearer ${token}`)
        }
      }
    }
  }

  if (config.url && !config.url.startsWith("http://") && !config.url.startsWith("https://")) {
    const cleanUrl = config.url.replace(/^\//, "")
    const firstSegment = cleanUrl.split("/")[0]

    if (!SERVICE_PREFIXES.includes(firstSegment)) {
      config.url = `pm/${cleanUrl}`
    }
  }
  return config
})

// Helper to keep frontend cache in sync even on failed requests
const syncPermissionsVersion = (headers?: Record<string, unknown> | null) => {
  const permissionsVersion = headers?.["x-permissions-version"] as string | undefined
  if (permissionsVersion && typeof window !== "undefined") {
    const currentVersion = localStorage.getItem("permissions_version")
    if (currentVersion !== permissionsVersion) {
      localStorage.setItem("permissions_version", permissionsVersion)
      window.dispatchEvent(
        new CustomEvent("permissions-version-changed", {
          detail: permissionsVersion,
        })
      )
    }
  }
}

// Response interceptor to handle errors and headers
axiosInstance.interceptors.response.use(
  (response) => {
    syncPermissionsVersion(response.headers)
    return response
  },
  async (error) => {
    // Ensure we sync versions even if the request fails (e.g. 403 Forbidden)
    if (error.response?.headers) {
      syncPermissionsVersion(error.response.headers)
    }

    if (error.response?.status === 401) {
      // Handle 401 (Unauthorized) - e.g., redirect to login or try to refresh token
      // For now, we'll just let the hooks handle it
    }

    if (error.response?.status === 403) {
      if (typeof window !== "undefined") {
        toast.error(
          "Your permissions were recently updated by an administrator. Please retry if applicable."
        )
      }
    }

    if (
      error.response?.status === 429 ||
      error.response?.data?.message === "Too many requests"
    ) {
      if (typeof window !== "undefined") {
        toast.error(error.response?.data?.message || "Too many requests")
      }
    }
    return Promise.reject(error)
  }
)
