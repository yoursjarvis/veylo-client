"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { usePermissions as useUserPermissions } from "@/hooks/use-permissions"
import { RotateCcw, ShieldAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  useCreateRole,
  useOrganizationRoles,
  usePermissions,
  useResetRoleToDefault,
  useUpdateRolePermissions,
} from "../../hooks/use-rbac"
import { HelpCard } from "./help-card"
import { PermissionsPanel } from "./permissions-panel"
import { PermissionsSummary } from "./permissions-summary"

interface RoleModalProps {
  organizationId: string
  roleId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RoleModal({
  organizationId,
  roleId,
  open,
  onOpenChange,
}: RoleModalProps) {
  const { data: permissions } = usePermissions()
  const { permissions: currentUserPermissions } = useUserPermissions({
    organizationId,
  })
  const isOrgOwner = currentUserPermissions.includes("*owner")

  const { data } = useOrganizationRoles(organizationId)
  const rolesList = data?.pages.flatMap((page) => page.data) ?? []

  const createRole = useCreateRole(organizationId)
  const updateRole = useUpdateRolePermissions(organizationId)
  const resetRole = useResetRoleToDefault(organizationId)

  const roleToEdit = rolesList.find((r) => r.id === roleId)
  const isEditing = !!roleId
  const isSystemDefault = !!roleToEdit?.isSystemDefault
  const isOwnerRole = roleToEdit?.name.toLowerCase() === "owner"

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [bypassPermissions, setBypassPermissions] = useState(false)
  const [selectedPermissionIds, setSelectedPermissionIds] = useState<string[]>(
    []
  )

  useEffect(() => {
    if (open) {
      if (roleToEdit) {
        setTimeout(() => {
          setName(roleToEdit.name)
          setDescription(roleToEdit.description || "")
          setBypassPermissions(Boolean(roleToEdit.bypassPermissions))
          setSelectedPermissionIds(
            roleToEdit.permissions.map((p) => p.permissionId)
          )
        }, 0)
      } else {
        setTimeout(() => {
          setName("")
          setDescription("")
          setBypassPermissions(false)
          setSelectedPermissionIds([])
        }, 0)
      }
    }
  }, [open, roleToEdit])

  const handleBatchChange = (ids: string[], checked: boolean) => {
    setSelectedPermissionIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => {
        if (checked) next.add(id)
        else next.delete(id)
      })
      return Array.from(next)
    })
  }

  const handleResetToDefault = async () => {
    if (!roleId) return
    try {
      const updated = await resetRole.mutateAsync(roleId)
      setSelectedPermissionIds(
        updated.permissions?.map((p) => p.permissionId) || []
      )
      setBypassPermissions(Boolean(updated.bypassPermissions))
      toast.success("Role permissions reset to default")
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || "Failed to reset role")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return toast.error("Role name is required.")

    try {
      if (isEditing) {
        if (!isOwnerRole) {
          await updateRole.mutateAsync({
            roleId: roleId!,
            ...(!isSystemDefault ? { name: name.trim() } : {}),
            description: description.trim() || null,
            permissionIds: selectedPermissionIds,
            ...(isOrgOwner ? { bypassPermissions } : {}),
          })
          toast.success("Role updated successfully")
        }
      } else {
        await createRole.mutateAsync({
          name: name.trim(),
          description: description.trim() || null,
          organizationId,
          permissionIds: selectedPermissionIds,
          ...(isOrgOwner ? { bypassPermissions } : {}),
        })
        toast.success("Role created successfully")
      }
      onOpenChange(false)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || "Failed to save role")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-fit max-h-[90vh] w-[80vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-[80vw]">
        <DialogHeader className="border-b bg-background p-6 pb-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <DialogTitle className="text-xl font-bold tracking-tight">
                  {isEditing
                    ? isOwnerRole
                      ? "View Owner Role"
                      : `Edit Role: ${roleToEdit?.name}`
                    : "Create Custom Role"}
                </DialogTitle>
                {isSystemDefault && (
                  <Badge variant="secondary" className="text-xs">
                    System Default
                  </Badge>
                )}
              </div>
              <DialogDescription>
                {isOwnerRole
                  ? "The Owner role has full unrestricted access and cannot be modified."
                  : isSystemDefault
                    ? "Customize permissions for this default role or reset it back to factory defaults."
                    : "Define the name, description, and permission matrix for this role."}
              </DialogDescription>
            </div>

            {isEditing && isSystemDefault && !isOwnerRole && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={resetRole.isPending}
                onClick={handleResetToDefault}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {resetRole.isPending ? "Resetting..." : "Reset to Default"}
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="flex h-full flex-col overflow-hidden md:flex-row">
          {/* Left Column: Role Info */}
          <div className="flex w-full flex-col gap-5 overflow-y-auto border-r bg-muted/20 p-6 md:w-[340px]">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Role Name
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSystemDefault || isOwnerRole}
                  placeholder="e.g. Guest Developer"
                  className="h-10"
                />
                {isSystemDefault && (
                  <p className="text-xs text-muted-foreground">
                    Default role names are fixed, but their permissions are customizable.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isOwnerRole}
                  placeholder="Describe what members with this role can do..."
                  className="min-h-[88px] resize-none"
                />
              </div>

              {isOrgOwner && !isOwnerRole && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
                  <div className="flex items-start gap-2.5">
                    <Checkbox
                      id="bypassPermissions"
                      checked={bypassPermissions}
                      onCheckedChange={(val) =>
                        setBypassPermissions(Boolean(val))
                      }
                      className="mt-0.5"
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor="bypassPermissions"
                        className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-amber-500" />
                        Full Admin Bypass
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Grants unrestricted access across all modules in the organization.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Summary
              </Label>
              <PermissionsSummary
                selectedIds={selectedPermissionIds}
                permissions={permissions || []}
              />
            </div>

            <div className="mt-auto pt-4">
              <HelpCard />
            </div>
          </div>

          {/* Right Column: Permissions Matrix */}
          <div className="flex-1 overflow-y-auto bg-background p-6">
            <form id="role-form" onSubmit={handleSubmit}>
              <PermissionsPanel
                permissions={permissions || []}
                selectedPermissionIds={selectedPermissionIds}
                onChange={(id, checked) => handleBatchChange([id], checked)}
                onBatchChange={handleBatchChange}
                disabled={isOwnerRole || bypassPermissions}
              />
            </form>
          </div>
        </div>

        <DialogFooter className="border-t bg-muted/30 p-6 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isOwnerRole ? "Close" : "Cancel"}
          </Button>
          {!isOwnerRole && (
            <Button
              type="submit"
              form="role-form"
              disabled={createRole.isPending || updateRole.isPending}
              className="px-6"
            >
              {createRole.isPending || updateRole.isPending
                ? "Saving..."
                : "Save Role"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
