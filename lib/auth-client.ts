import {
  lastLoginMethodClient,
  organizationClient,
  twoFactorClient,
  adminClient,
} from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

const getBaseURL = () => {
  if (process.env.NEXT_PUBLIC_BETTER_AUTH_URL) {
    return process.env.NEXT_PUBLIC_BETTER_AUTH_URL
  }
  if (typeof window !== "undefined") {
    const hostname = window.location.hostname
    if (hostname.includes("veylo.com")) {
      return `${window.location.protocol}//api.veylo.com:4000`
    }
    if (hostname.includes("veylo.local")) {
      return `${window.location.protocol}//api.veylo.local:4000`
    }
  }
  return "http://localhost:4000"
}

export const authClient = createAuthClient({
  baseURL: getBaseURL(),
  basePath: "/api/v1/auth",
  user: {
    additionalFields: {
      timezone: { type: "string" },
      dateTimeFormat: { type: "string" },
    },
  },
  plugins: [
    lastLoginMethodClient(),
    organizationClient(),
    twoFactorClient(),
    adminClient(),
  ],
})
