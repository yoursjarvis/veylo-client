"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { axiosInstance } from "@/lib/axios"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import {
  Check,
  ChevronDown,
  Plus,
  Search,
  Shield,
  ShieldBan,
  ShieldCheck,
  Trash2,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import {
  useAssignRole,
  useEffectivePermissionsBreakdown,
  useOrganizationRoles,
  usePermissions,
  useUpdateUserModuleAccess,
  useUpsertUserOverrides,
  useUserAssignments,
  useUserModuleAccess,
  useUserOverrides,
} from "../hooks/use-rbac"

interface RoleAssignmentModalProps {
  userId: string
  userName: string
  organizationId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

type AssignmentRow = {
  id: string
  roleId: string
  scopeType: "ORGANIZATION" | "PROJECT"
  scopeId: string
}

export function RoleAssignmentModal({
  userId,
  userName,
  organizationId,
  open,
  onOpenChange,
}: RoleAssignmentModalProps) {
  const [activeTab, setActiveTab] = useState("roles")
  const { data } = useOrganizationRoles(organizationId)
  const roles = data?.pages.flatMap((page) => page.data) ?? []
  const { mutateAsync: assignRole, isPending: isSavingRoles } = useAssignRole()
  const { data: allPermissions } = usePermissions()

  const { data: userAssignments, isFetching: isFetchingAssignments } =
    useUserAssignments(userId)

  const [rows, setRows] = useState<AssignmentRow[]>([])

  // Overrides state (local edits layered on top of server overrides)
  const [overrideScopeType, setOverrideScopeType] = useState<
    "ORGANIZATION" | "PROJECT"
  >("ORGANIZATION")
  const [overrideProjectId, setOverrideProjectId] = useState<string>("")
  const [overrideSearch, setOverrideSearch] = useState("")
  const [draftOverrides, setDraftOverrides] = useState<
    Record<string, "ALLOW" | "DENY" | "INHERIT">
  >({})

  // Effective preview state
  const [previewSearch, setPreviewSearch] = useState("")
  const [previewProjectId, setPreviewProjectId] = useState<string>("")

  const effectiveOverrideScopeId =
    overrideScopeType === "PROJECT" ? overrideProjectId : organizationId

  const { data: existingOverrides } = useUserOverrides(
    userId,
    organizationId,
    overrideScopeType,
    effectiveOverrideScopeId || undefined
  )
  const upsertOverrides = useUpsertUserOverrides()

  const { data: effectiveBreakdown, isFetching: isFetchingBreakdown } =
    useEffectivePermissionsBreakdown(
      userId,
      organizationId,
      previewProjectId || undefined
    )

  const { data: moduleAccess, isFetching: isFetchingModuleAccess } =
    useUserModuleAccess(organizationId, userId)
  const updateModuleAccess = useUpdateUserModuleAccess(organizationId, userId)

  const overrideEffects = useMemo(() => {
    const map: Record<string, "ALLOW" | "DENY"> = {}
    existingOverrides?.forEach((ov) => {
      map[ov.permissionId] = ov.effect
    })
    Object.entries(draftOverrides).forEach(([permId, effect]) => {
      if (effect === "INHERIT") delete map[permId]
      else map[permId] = effect
    })
    return map
  }, [existingOverrides, draftOverrides])

  useEffect(() => {
    if (userAssignments && open) {
      setTimeout(() => {
        if (userAssignments.length === 0) {
          setRows([
            {
              id: Math.random().toString(36),
              roleId: "",
              scopeType: "ORGANIZATION",
              scopeId: organizationId,
            },
          ])
        } else {
          setRows(
            userAssignments
              .filter(
                (a) =>
                  a.scopeType === "ORGANIZATION" || a.scopeType === "PROJECT"
              )
              .map((a) => ({
                id: a.id || Math.random().toString(36),
                roleId: a.roleId,
                scopeType: a.scopeType as "ORGANIZATION" | "PROJECT",
                scopeId: a.scopeId,
              }))
          )
        }
      }, 0)
    } else if (!open) {
      setTimeout(() => {
        setRows([])
        setActiveTab("roles")
      }, 0)
    }
  }, [userAssignments, organizationId, open])

  const { data: projects } = useQuery({
    queryKey: ["projects", organizationId],
    queryFn: async () => {
      const { data } = await axiosInstance.get(
        `/organizations/${organizationId}/projects`
      )
      return data.data as Array<{ id: string; name: string }>
    },
    enabled: open,
  })

  const handleAssignRoles = async () => {
    try {
      const currentScopes = new Map<
        string,
        { scopeType: string; scopeId: string; roleIds: string[] }
      >()
      for (const row of rows) {
        if (!row.roleId) continue
        if (!row.scopeId && row.scopeType !== "ORGANIZATION") continue
        const key = `${row.scopeType}:${row.scopeId}`
        if (!currentScopes.has(key)) {
          currentScopes.set(key, {
            scopeType: row.scopeType,
            scopeId: row.scopeId,
            roleIds: [],
          })
        }
        const scope = currentScopes.get(key)!
        if (!scope.roleIds.includes(row.roleId)) {
          scope.roleIds.push(row.roleId)
        }
      }

      const previousScopes = new Set<string>()
      if (userAssignments) {
        for (const a of userAssignments) {
          previousScopes.add(`${a.scopeType}:${a.scopeId}`)
        }
      }

      for (const key of previousScopes) {
        if (!currentScopes.has(key)) {
          const [scopeType, scopeId] = key.split(":")
          currentScopes.set(key, { scopeType, scopeId, roleIds: [] })
        }
      }

      const promises = Array.from(currentScopes.values()).map((scope) =>
        assignRole({
          userId,
          roleIds: scope.roleIds,
          scopeType: scope.scopeType as "ORGANIZATION" | "PROJECT",
          scopeId: scope.scopeId,
        })
      )

      await Promise.all(promises)
      toast.success("Role assignments updated")
      onOpenChange(false)
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || "Failed to update roles")
    }
  }

  const handleSaveOverrides = async () => {
    if (overrideScopeType === "PROJECT" && !overrideProjectId) {
      toast.error("Please select a project first.")
      return
    }
    try {
      await upsertOverrides.mutateAsync({
        userId,
        organizationId,
        scopeType: overrideScopeType,
        scopeId: effectiveOverrideScopeId,
        overrides: Object.entries(overrideEffects).map(
          ([permissionId, effect]) => ({
            permissionId,
            effect,
          })
        ),
      })
      setDraftOverrides({})
      toast.success("User permission overrides saved")
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      toast.error(error.response?.data?.message || "Failed to save overrides")
    }
  }

  const addRow = () => {
    setRows([
      ...rows,
      {
        id: Math.random().toString(36),
        roleId: "",
        scopeType: "ORGANIZATION",
        scopeId: organizationId,
      },
    ])
  }

  const removeRow = (id: string) => {
    const newRows = rows.filter((r) => r.id !== id)
    if (newRows.length === 0) {
      newRows.push({
        id: Math.random().toString(36),
        roleId: "",
        scopeType: "ORGANIZATION",
        scopeId: organizationId,
      })
    }
    setRows(newRows)
  }

  const updateRow = (id: string, updates: Partial<AssignmentRow>) => {
    setRows(rows.map((r) => (r.id === id ? { ...r, ...updates } : r)))
  }

  const filteredOverridePermissions = useMemo(() => {
    const list = allPermissions || []
    const q = overrideSearch.trim().toLowerCase()
    if (!q) return list
    return list.filter(
      (p) =>
        p.resource.toLowerCase().includes(q) ||
        p.action.toLowerCase().includes(q) ||
        p.module.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    )
  }, [allPermissions, overrideSearch])

  const filteredPreviewPermissions = useMemo(() => {
    const list = effectiveBreakdown?.permissions || []
    const q = previewSearch.trim().toLowerCase()
    if (!q) return list
    return list.filter(
      (p) =>
        p.code.toLowerCase().includes(q) ||
        p.module.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    )
  }, [effectiveBreakdown, previewSearch])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-4xl flex-col overflow-hidden sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Manage Access for {userName}
          </DialogTitle>
          <DialogDescription>
            Assign organization or project roles, configure direct permission
            overrides, and preview effective access.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="roles">Role Assignments</TabsTrigger>
            <TabsTrigger value="apps">App Access</TabsTrigger>
            <TabsTrigger value="overrides">
              Permission Overrides
              {Object.keys(overrideEffects).length > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-[10px]">
                  {Object.keys(overrideEffects).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="preview">Effective Permissions</TabsTrigger>
          </TabsList>

          {/* Tab 1: Role Assignments */}
          <TabsContent
            value="roles"
            className="mt-4 flex-1 overflow-y-auto pr-1"
          >
            <TooltipProvider>
              <div className="space-y-4">
                <div className="mb-2 flex items-center gap-3 px-1">
                  <Label className="flex-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Role
                  </Label>
                  <Label className="flex-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Scope
                  </Label>
                  <Label className="flex-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Target
                  </Label>
                  <div className="w-[80px]" />
                </div>

                {isFetchingAssignments ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    Loading existing role assignments...
                  </div>
                ) : (
                  <div className="space-y-3">
                    {rows.map((row, index) => (
                      <AssignmentRowItem
                        key={row.id}
                        row={row}
                        isLast={index === rows.length - 1}
                        roles={roles}
                        projects={projects}
                        organizationId={organizationId}
                        updateRow={updateRow}
                        removeRow={removeRow}
                        addRow={addRow}
                      />
                    ))}
                  </div>
                )}
              </div>
            </TooltipProvider>
          </TabsContent>

          {/* Tab 2: App / Module Access */}
          <TabsContent
            value="apps"
            className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1"
          >
            {isFetchingModuleAccess || !moduleAccess ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Loading app access settings...
              </div>
            ) : (
              <div className="divide-y rounded-lg border">
                {(
                  [
                    {
                      key: "hasPmAccess" as const,
                      label: "Project Management (PM)",
                      desc: "Access to projects, tasks, sprints, docs, and goals.",
                      enabledInOrg: moduleAccess.orgModules.isPmEnabled,
                      value: moduleAccess.hasPmAccess,
                    },
                    {
                      key: "hasHrmsAccess" as const,
                      label: "HRMS",
                      desc: "Access to employee directory, attendance, leave, and payroll.",
                      enabledInOrg: moduleAccess.orgModules.isHrmsEnabled,
                      value: moduleAccess.hasHrmsAccess,
                    },
                    {
                      key: "hasHiringAccess" as const,
                      label: "Hiring & ATS",
                      desc: "Access to job postings, candidates, and interview scheduling.",
                      enabledInOrg: moduleAccess.orgModules.isHiringEnabled,
                      value: moduleAccess.hasHiringAccess,
                    },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {item.label}
                        </span>
                        {!item.enabledInOrg && (
                          <Badge variant="outline" className="text-[10px]">
                            Disabled in Org
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                    <Switch
                      checked={item.value}
                      disabled={
                        !item.enabledInOrg || updateModuleAccess.isPending
                      }
                      onCheckedChange={async (checked) => {
                        try {
                          await updateModuleAccess.mutateAsync({
                            [item.key]: checked,
                          })
                          toast.success(`${item.label} access updated`)
                        } catch {
                          toast.error("Failed to update app access")
                        }
                      }}
                    />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Tab 3: Direct Permission Overrides (Allow / Deny) */}
          <TabsContent
            value="overrides"
            className="mt-4 flex flex-1 flex-col space-y-3 overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={overrideScopeType}
                onValueChange={(v) => {
                  setOverrideScopeType(v as "ORGANIZATION" | "PROJECT")
                  if (v === "ORGANIZATION") setOverrideProjectId("")
                }}
              >
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ORGANIZATION">Organization</SelectItem>
                  <SelectItem value="PROJECT">Specific Project</SelectItem>
                </SelectContent>
              </Select>

              {overrideScopeType === "PROJECT" && (
                <Select
                  value={overrideProjectId}
                  onValueChange={(v) => setOverrideProjectId(v || "")}
                >
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Select a project..." />
                  </SelectTrigger>
                  <SelectContent>
                    {projects?.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search permissions to allow or deny..."
                  className="pl-9"
                  value={overrideSearch}
                  onChange={(e) => setOverrideSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto rounded-lg border">
              <div className="divide-y">
                {filteredOverridePermissions.map((perm) => {
                  const current: "ALLOW" | "DENY" | "INHERIT" =
                    (overrideEffects[perm.id] as "ALLOW" | "DENY" | undefined) ??
                    "INHERIT"
                  return (
                    <div
                      key={perm.id}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 hover:bg-muted/30"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium">
                            {perm.resource}:{perm.action}
                          </span>
                          <Badge variant="outline" className="text-[10px]">
                            {perm.module}
                          </Badge>
                        </div>
                        {perm.description && (
                          <p className="truncate text-xs text-muted-foreground">
                            {perm.description}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1 rounded-md border bg-muted/30 p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setDraftOverrides((prev) => ({
                              ...prev,
                              [perm.id]: "INHERIT",
                            }))
                          }
                          className={cn(
                            "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                            current === "INHERIT"
                              ? "bg-background text-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          Inherit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftOverrides((prev) => ({
                              ...prev,
                              [perm.id]: "ALLOW",
                            }))
                          }
                          className={cn(
                            "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                            current === "ALLOW"
                              ? "bg-emerald-600 text-white shadow-xs"
                              : "text-muted-foreground hover:text-emerald-600"
                          )}
                        >
                          Allow
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftOverrides((prev) => ({
                              ...prev,
                              [perm.id]: "DENY",
                            }))
                          }
                          className={cn(
                            "rounded px-2.5 py-1 text-xs font-medium transition-colors",
                            current === "DENY"
                              ? "bg-destructive text-white shadow-xs"
                              : "text-muted-foreground hover:text-destructive"
                          )}
                        >
                          Deny
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          {/* Tab 3: Effective Permissions Preview */}
          <TabsContent
            value="preview"
            className="mt-4 flex flex-1 flex-col space-y-3 overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Select
                value={previewProjectId || "__ORG__"}
                onValueChange={(v) =>
                  setPreviewProjectId(v === "__ORG__" || !v ? "" : v)
                }
              >
                <SelectTrigger className="w-60">
                  <SelectValue placeholder="Scope: Organization-wide" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__ORG__">
                    Scope: Organization-wide
                  </SelectItem>
                  {projects?.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      Project: {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Filter effective permissions..."
                  className="pl-9"
                  value={previewSearch}
                  onChange={(e) => setPreviewSearch(e.target.value)}
                />
              </div>
            </div>

            {effectiveBreakdown?.isOwner && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
                This user is the Organization Owner and automatically has all
                permissions.
              </div>
            )}

            <div className="flex-1 overflow-y-auto rounded-lg border">
              {isFetchingBreakdown ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Computing effective permissions...
                </div>
              ) : (
                <div className="divide-y">
                  {filteredPreviewPermissions.map((entry) => (
                    <div
                      key={entry.permissionId}
                      className="flex items-center justify-between gap-4 px-4 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium">
                            {entry.code}
                          </span>
                          {entry.override === "ALLOW" && (
                            <Badge className="bg-emerald-600 text-[10px]">
                              Override: ALLOW
                            </Badge>
                          )}
                          {entry.override === "DENY" && (
                            <Badge variant="destructive" className="text-[10px]">
                              Override: DENY
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {entry.sources.length > 0
                            ? `From: ${entry.sources.join(", ")}`
                            : entry.override
                              ? "Direct user override"
                              : "Not granted by any role"}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {entry.effective ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                            <ShieldCheck className="h-4 w-4" />
                            Allowed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <ShieldBan className="h-4 w-4" />
                            Denied
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {activeTab === "roles" && (
            <Button onClick={handleAssignRoles} disabled={isSavingRoles}>
              {isSavingRoles ? "Saving..." : "Save Role Assignments"}
            </Button>
          )}
          {activeTab === "overrides" && (
            <Button
              onClick={handleSaveOverrides}
              disabled={upsertOverrides.isPending}
            >
              <Check className="mr-1.5 h-4 w-4" />
              {upsertOverrides.isPending ? "Saving..." : "Save Overrides"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AssignmentRowItem({
  row,
  isLast,
  roles,
  projects,
  organizationId,
  updateRow,
  removeRow,
  addRow,
}: {
  row: AssignmentRow
  isLast: boolean
  roles: { id: string; name: string }[]
  projects: { id: string; name: string }[] | undefined
  organizationId: string
  updateRow: (id: string, updates: Partial<AssignmentRow>) => void
  removeRow: (id: string) => void
  addRow: () => void
}) {
  const [roleOpen, setRoleOpen] = useState(false)
  const [scopeTypeOpen, setScopeTypeOpen] = useState(false)
  const [projectOpen, setProjectOpen] = useState(false)

  return (
    <div className="flex items-center gap-3">
      {/* Role Combobox */}
      <div className="min-w-0 flex-1">
        <Popover open={roleOpen} onOpenChange={setRoleOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={roleOpen}
                className="w-full justify-between font-normal"
              >
                <span className="truncate">
                  {row.roleId
                    ? roles.find((r) => r.id === row.roleId)?.name
                    : "Select role..."}
                </span>
                <ChevronDown
                  className="ml-2 h-3 w-3 shrink-0 opacity-50"
                />
              </Button>
            }
          />
          <PopoverContent
            className="w-[--radix-popover-trigger-width] p-0"
            align="start"
          >
            <Command>
              <CommandInput placeholder="Search role..." />
              <CommandList>
                <CommandEmpty>No roles found.</CommandEmpty>
                <CommandGroup>
                  {roles.map((r) => (
                    <CommandItem
                      key={r.id}
                      value={r.name}
                      onSelect={() => {
                        updateRow(row.id, { roleId: r.id })
                        setRoleOpen(false)
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-3 w-3",
                          row.roleId === r.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {r.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Scope Type Combobox */}
      <div className="min-w-0 flex-1">
        <Popover open={scopeTypeOpen} onOpenChange={setScopeTypeOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={scopeTypeOpen}
                className="w-full justify-between font-normal"
              >
                <span className="truncate">
                  {row.scopeType === "ORGANIZATION"
                    ? "Organization"
                    : "Project"}
                </span>
                <ChevronDown
                  className="ml-2 h-3 w-3 shrink-0 opacity-50"
                />
              </Button>
            }
          />
          <PopoverContent
            className="w-[--radix-popover-trigger-width] p-0"
            align="start"
          >
            <Command>
              <CommandList>
                <CommandGroup>
                  <CommandItem
                    value="ORGANIZATION"
                    onSelect={() => {
                      updateRow(row.id, {
                        scopeType: "ORGANIZATION",
                        scopeId: organizationId,
                      })
                      setScopeTypeOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-3 w-3",
                        row.scopeType === "ORGANIZATION"
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    Organization
                  </CommandItem>
                  <CommandItem
                    value="PROJECT"
                    onSelect={() => {
                      updateRow(row.id, {
                        scopeType: "PROJECT",
                        scopeId: "",
                      })
                      setScopeTypeOpen(false)
                    }}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-3 w-3",
                        row.scopeType === "PROJECT"
                          ? "opacity-100"
                          : "opacity-0"
                      )}
                    />
                    Project
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Target Scope Combobox */}
      <div className="min-w-0 flex-1">
        {row.scopeType === "ORGANIZATION" && (
          <Button
            variant="outline"
            disabled
            className="w-full justify-start font-normal text-muted-foreground"
          >
            Current Organization
          </Button>
        )}

        {row.scopeType === "PROJECT" && (
          <Popover open={projectOpen} onOpenChange={setProjectOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={projectOpen}
                  className="w-full justify-between font-normal"
                >
                  <span className="truncate">
                    {row.scopeId && projects?.length
                      ? projects.find((p) => p.id === row.scopeId)?.name ||
                        "Select project..."
                      : "Select project..."}
                  </span>
                  <ChevronDown
                    className="ml-2 h-3 w-3 shrink-0 opacity-50"
                  />
                </Button>
              }
            />
            <PopoverContent
              className="w-[--radix-popover-trigger-width] p-0"
              align="start"
            >
              <Command>
                <CommandInput placeholder="Search project..." />
                <CommandList>
                  <CommandEmpty>No projects found.</CommandEmpty>
                  <CommandGroup>
                    {projects?.map((project) => (
                      <CommandItem
                        key={project.id}
                        value={project.name}
                        onSelect={() => {
                          updateRow(row.id, { scopeId: project.id })
                          setProjectOpen(false)
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-3 w-3",
                            row.scopeId === project.id
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {project.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      </div>

      <div className="flex w-[80px] items-center gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeRow(row.id)}
                className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            }
          />
          <TooltipContent>
            <p>Remove Assignment</p>
          </TooltipContent>
        </Tooltip>

        {isLast && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={addRow}
                  className="shrink-0 text-primary hover:bg-primary/10 hover:text-primary"
                >
                  <Plus className="h-3 w-3" />
                </Button>
              }
            />
            <TooltipContent>
              <p>Add Assignment</p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </div>
  )
}
