"use client"

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  XCircle,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { useTheme } from "@/components/theme-provider"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()

  return (
    <Sonner
      theme={resolvedTheme}
      className="toaster group"
      icons={{
        success: (
          <CheckCircle2
            strokeWidth={2}
            className="size-4"
          />
        ),
        info: (
          <Info
            strokeWidth={2}
            className="size-4"
          />
        ),
        warning: (
          <AlertTriangle
            strokeWidth={2}
            className="size-4"
          />
        ),
        error: (
          <XCircle
            strokeWidth={2}
            className="size-4"
          />
        ),
        loading: (
          <Loader2
            strokeWidth={2}
            className="size-4 animate-spin"
          />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
