"use client"

import { useState, useRef } from "react"
import { useForm } from "@tanstack/react-form"
import { z } from "zod"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Building03Icon, Upload04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Field, FieldError } from "@/components/ui/field"
import { axiosInstance } from "@/lib/axios"
import { authClient } from "@/lib/auth-client"

const orgSetupSchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters"),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
})

export function OrgSetupWizard() {
  const queryClient = useQueryClient()
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm({
    defaultValues: {
      name: "",
      slug: "",
    },
    onSubmit: async ({
      value,
    }: {
      value: { name: string; slug: string }
    }) => {
      try {
        const formData = new FormData()
        formData.append("name", value.name)
        formData.append("slug", value.slug)
        if (logoFile) {
          formData.append("logo", logoFile)
        }

        await axiosInstance.post("/org/setup", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })

        // Force reload auth session
        await queryClient.invalidateQueries({ queryKey: ["auth"] })
        await authClient.getSession()

        toast.success("Organization created successfully!")

        // Redirect to new tenant PM subdomain
        const protocol = window.location.protocol
        const hostParts = window.location.host.split(":")
        const hostname = hostParts[0]
        const port = hostParts[1] ? `:${hostParts[1]}` : ""

        let domain = hostname
        const parts = hostname.split(".")
        if (parts.length >= 2) {
          domain = parts.slice(-2).join(".")
        }

        window.location.href = `${protocol}//${value.slug}.pm.${domain}${port}/dashboard`
      } catch (error: unknown) {
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: { data?: { message?: string } }
          }
          toast.error(
            axiosError.response?.data?.message ||
              "Failed to create organization"
          )
        } else {
          toast.error("Failed to create organization")
        }
      }
    },
  } as Parameters<typeof useForm>[0])

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Logo must be less than 5MB")
        return
      }
      setLogoFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const autoGenerateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/[^\w-]+/g, "")
      .replace(/(^-|-$)+/g, "")
  }

  return (
    <div className="flex animate-in flex-col space-y-8 duration-500 fade-in slide-in-from-bottom-4">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-bold tracking-tight">
          Set up your organization
        </h1>
        <p className="text-sm text-muted-foreground">
          This represents your company or team.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className="space-y-6"
      >
        <div className="animate-in space-y-5 slide-in-from-right-4">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div
              className="relative flex size-24 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-colors hover:bg-muted"
              onClick={() => fileInputRef.current?.click()}
            >
              {logoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoPreview}
                  alt="Logo preview"
                  className="size-full rounded-xl object-cover"
                />
              ) : (
                <div className="flex flex-col items-center text-muted-foreground">
                  <HugeiconsIcon
                    icon={Upload04Icon}
                    size={24}
                    className="mb-1"
                  />
                  <span className="text-2xs font-medium tracking-wider uppercase">
                    Upload Logo
                  </span>
                </div>
              )}
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleLogoChange}
              />
            </div>
            <p className="text-xs text-muted-foreground">Optional, max 5MB</p>
          </div>

          <form.Field
            name="name"
            validators={{
              onChange: ({ value }: { value: unknown }) => {
                const strValue = typeof value === "string" ? value : ""
                const res = orgSetupSchema.shape.name.safeParse(strValue)
                return res.success ? undefined : res.error.errors[0]?.message
              },
            }}
            listeners={{
              onChange: ({ value }: { value: string }) => {
                const currentSlug = form.getFieldValue("slug")
                if (
                  !currentSlug ||
                  currentSlug === autoGenerateSlug(value.slice(0, -1))
                ) {
                  form.setFieldValue("slug", autoGenerateSlug(value))
                }
              },
            }}
          >
            {(field) => (
              <Field>
                <Label
                  htmlFor={field.name}
                  className="flex items-center gap-2"
                >
                  <HugeiconsIcon icon={Building03Icon} size={16} />
                  Organization Name
                </Label>
                <Input
                  id={field.name}
                  placeholder="e.g. Acme Corp"
                  value={(field.state.value as string) || ""}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                <FieldError
                  errors={field.state.meta.errors.map((e) => ({
                    message: typeof e === "string" ? e : (e as unknown as { message?: string })?.message,
                  }))}
                />
              </Field>
            )}
          </form.Field>

          <form.Field
            name="slug"
            validators={{
              onChange: ({ value }: { value: unknown }) => {
                const strValue = typeof value === "string" ? value : ""
                const res = orgSetupSchema.shape.slug.safeParse(strValue)
                return res.success ? undefined : res.error.errors[0]?.message
              },
            }}
          >
            {(field) => (
              <Field>
                <Label htmlFor={field.name}>URL Slug</Label>
                <div className="flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-muted-foreground sm:text-sm">
                    https://
                  </span>
                  <Input
                    id={field.name}
                    className="rounded-l-none"
                    placeholder="acme-corp"
                    value={(field.state.value as string) || ""}
                    onBlur={field.handleBlur}
                    onChange={(e) =>
                      field.handleChange(e.target.value.toLowerCase())
                    }
                  />
                  <span className="inline-flex items-center rounded-r-md border border-l-0 border-input bg-muted px-3 text-muted-foreground sm:text-sm">
                    .veylo.test
                  </span>
                </div>
                <FieldError
                  errors={field.state.meta.errors.map((e) => ({
                    message: typeof e === "string" ? e : (e as unknown as { message?: string })?.message,
                  }))}
                />
              </Field>
            )}
          </form.Field>

          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                className="mt-6 w-full"
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting ? "Creating Organization..." : "Create Organization"}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </form>
    </div>
  )
}
