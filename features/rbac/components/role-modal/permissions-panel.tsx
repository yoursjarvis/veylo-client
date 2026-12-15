"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  Search,
  ChevronDown,
  ChevronRight,
  CheckSquare,
  Square,
} from "lucide-react"
import { cn } from "@/lib/utils"

export interface PermissionItemData {
  id: string
  module: string
  resource: string
  action: string
  description: string
}

interface PermissionsPanelProps {
  permissions: PermissionItemData[]
  selectedPermissionIds: string[]
  onChange: (id: string, checked: boolean) => void
  onBatchChange?: (ids: string[], checked: boolean) => void
  disabled?: boolean
}

const ACTION_COLUMN_MAP: Record<string, string> = {
  read: "View",
  view: "View",
  create: "Create",
  update: "Edit",
  edit: "Edit",
  delete: "Delete",
}

const MATRIX_COLUMNS = ["View", "Create", "Edit", "Delete"] as const

function formatLabel(raw: string): string {
  return raw
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function PermissionsPanel({
  permissions,
  selectedPermissionIds,
  onChange,
  onBatchChange,
  disabled,
}: PermissionsPanelProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [collapsedModules, setCollapsedModules] = useState<
    Record<string, boolean>
  >({})

  const selectedSet = useMemo(
    () => new Set(selectedPermissionIds),
    [selectedPermissionIds]
  )

  const handleBatch = (ids: string[], checked: boolean) => {
    if (onBatchChange) {
      onBatchChange(ids, checked)
    } else {
      ids.forEach((id) => onChange(id, checked))
    }
  }

  const groupedByModule = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const modules: Record<
      string,
      {
        allIds: string[]
        resources: Record<
          string,
          {
            byColumn: Partial<Record<(typeof MATRIX_COLUMNS)[number], PermissionItemData>>
            extra: PermissionItemData[]
            allIds: string[]
          }
        >
      }
    > = {}

    for (const p of permissions) {
      if (q) {
        const matches =
          p.module.toLowerCase().includes(q) ||
          p.resource.toLowerCase().includes(q) ||
          p.action.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
        if (!matches) continue
      }

      const mod = p.module || "GENERAL"
      if (!modules[mod]) {
        modules[mod] = { allIds: [], resources: {} }
      }
      modules[mod].allIds.push(p.id)

      if (!modules[mod].resources[p.resource]) {
        modules[mod].resources[p.resource] = {
          byColumn: {},
          extra: [],
          allIds: [],
        }
      }
      const resGroup = modules[mod].resources[p.resource]
      resGroup.allIds.push(p.id)

      const col = ACTION_COLUMN_MAP[p.action.toLowerCase()] as
        | (typeof MATRIX_COLUMNS)[number]
        | undefined
      if (col && !resGroup.byColumn[col]) {
        resGroup.byColumn[col] = p
      } else {
        resGroup.extra.push(p)
      }
    }

    return modules
  }, [permissions, searchQuery])

  const moduleEntries = Object.entries(groupedByModule)

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Label className="text-base font-semibold tracking-tight">
              Permission Matrix
            </Label>
            <p className="text-xs text-muted-foreground">
              Configure fine-grained resource access grouped by module.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="h-8 gap-1.5 text-xs"
              disabled={disabled}
              onClick={() =>
                handleBatch(
                  permissions.map((p) => p.id),
                  true
                )
              }
            >
              <CheckSquare className="h-3.5 w-3.5" /> Select All
            </Button>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              className="h-8 gap-1.5 text-xs"
              disabled={disabled}
              onClick={() =>
                handleBatch(
                  permissions.map((p) => p.id),
                  false
                )
              }
            >
              <Square className="h-3.5 w-3.5" /> Clear All
            </Button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Filter by module, resource, or action..."
            className="h-9 pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="space-y-4 overflow-y-auto pr-1">
          {moduleEntries.length === 0 ? (
            <div className="rounded-xl border border-dashed py-12 text-center text-sm text-muted-foreground">
              No permissions match your search.
            </div>
          ) : (
            moduleEntries.map(([moduleName, modData]) => {
              const isExpanded = searchQuery
                ? true
                : !collapsedModules[moduleName]
              const selectedCount = modData.allIds.filter((id) =>
                selectedSet.has(id)
              ).length
              const allSelected =
                modData.allIds.length > 0 &&
                selectedCount === modData.allIds.length

              return (
                <div
                  key={moduleName}
                  className="overflow-hidden rounded-xl border bg-card"
                >
                  <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
                    <button
                      type="button"
                      className="flex items-center gap-2 text-left text-sm font-semibold"
                      onClick={() =>
                        setCollapsedModules((prev) => ({
                          ...prev,
                          [moduleName]: !prev[moduleName],
                        }))
                      }
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span>{formatLabel(moduleName)}</span>
                      <Badge
                        variant={selectedCount > 0 ? "default" : "secondary"}
                        className="ml-1 text-[10px]"
                      >
                        {selectedCount} / {modData.allIds.length}
                      </Badge>
                    </button>

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={disabled}
                      className="h-7 text-xs"
                      onClick={() =>
                        handleBatch(modData.allIds, !allSelected)
                      }
                    >
                      {allSelected ? "Deselect Module" : "Select Module"}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b bg-muted/20 text-xs text-muted-foreground">
                            <th className="px-4 py-2 text-left font-medium">
                              Resource
                            </th>
                            {MATRIX_COLUMNS.map((col) => (
                              <th
                                key={col}
                                className="w-16 px-2 py-2 text-center font-medium"
                              >
                                {col}
                              </th>
                            ))}
                            <th className="px-4 py-2 text-left font-medium">
                              Special / Other
                            </th>
                            <th className="w-16 px-3 py-2 text-center font-medium">
                              All
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {Object.entries(modData.resources).map(
                            ([resourceName, resGroup]) => {
                              const resAllSelected = resGroup.allIds.every(
                                (id) => selectedSet.has(id)
                              )
                              return (
                                <tr
                                  key={resourceName}
                                  className="transition-colors hover:bg-muted/20"
                                >
                                  <td className="px-4 py-2.5 font-medium whitespace-nowrap">
                                    {formatLabel(resourceName)}
                                  </td>
                                  {MATRIX_COLUMNS.map((col) => {
                                    const perm = resGroup.byColumn[col]
                                    if (!perm) {
                                      return (
                                        <td
                                          key={col}
                                          className="px-2 py-2.5 text-center text-muted-foreground/40"
                                        >
                                          —
                                        </td>
                                      )
                                    }
                                    const checked = selectedSet.has(perm.id)
                                    return (
                                      <td
                                        key={col}
                                        className="px-2 py-2.5 text-center"
                                      >
                                        <Tooltip>
                                          <TooltipTrigger
                                            render={
                                              <div className="inline-flex items-center justify-center">
                                                <Checkbox
                                                  checked={checked}
                                                  disabled={disabled}
                                                  onCheckedChange={(val) =>
                                                    onChange(
                                                      perm.id,
                                                      Boolean(val)
                                                    )
                                                  }
                                                />
                                              </div>
                                            }
                                          />
                                          <TooltipContent>
                                            <p className="font-mono text-xs">
                                              {perm.resource}:{perm.action}
                                            </p>
                                            {perm.description && (
                                              <p className="text-xs text-muted-foreground">
                                                {perm.description}
                                              </p>
                                            )}
                                          </TooltipContent>
                                        </Tooltip>
                                      </td>
                                    )
                                  })}
                                  <td className="px-4 py-2.5">
                                    {resGroup.extra.length === 0 ? (
                                      <span className="text-xs text-muted-foreground/40">
                                        —
                                      </span>
                                    ) : (
                                      <div className="flex flex-wrap gap-1.5">
                                        {resGroup.extra.map((perm) => {
                                          const checked = selectedSet.has(
                                            perm.id
                                          )
                                          return (
                                            <Tooltip key={perm.id}>
                                              <TooltipTrigger
                                                render={
                                                  <button
                                                    type="button"
                                                    disabled={disabled}
                                                    onClick={() =>
                                                      onChange(
                                                        perm.id,
                                                        !checked
                                                      )
                                                    }
                                                    className={cn(
                                                      "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs transition-colors",
                                                      checked
                                                        ? "border-primary bg-primary/10 font-medium text-primary"
                                                        : "border-border bg-background text-muted-foreground hover:bg-muted",
                                                      disabled &&
                                                        "cursor-not-allowed opacity-60"
                                                    )}
                                                  >
                                                    {formatLabel(perm.action)}
                                                  </button>
                                                }
                                              />
                                              <TooltipContent>
                                                <p className="font-mono text-xs">
                                                  {perm.resource}:{perm.action}
                                                </p>
                                                {perm.description && (
                                                  <p className="text-xs text-muted-foreground">
                                                    {perm.description}
                                                  </p>
                                                )}
                                              </TooltipContent>
                                            </Tooltip>
                                          )
                                        })}
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-3 py-2.5 text-center">
                                    <Checkbox
                                      checked={resAllSelected}
                                      disabled={disabled}
                                      onCheckedChange={(val) =>
                                        handleBatch(
                                          resGroup.allIds,
                                          Boolean(val)
                                        )
                                      }
                                    />
                                  </td>
                                </tr>
                              )
                            }
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>
    </TooltipProvider>
  )
}
