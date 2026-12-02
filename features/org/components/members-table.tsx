"use client"
"use no memo"

import { IconStack } from "@/components/reui/icon-stack"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ROLES } from "@/constants/roles"
import { RoleAssignmentModal } from "@/features/rbac/components/role-assignment-modal"
import { usePermissions } from "@/hooks/use-permissions"
import { authClient } from "@/lib/auth-client"
import { formatDateTime } from "@/lib/datetime-formatter"
import {
  AddTeamIcon,
  Cancel01Icon,
  Key01Icon,
  LeftToRightListBulletIcon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  Shield01Icon,
  StopIcon,
  UserAdd01Icon,
  UserBlock01Icon,
  UserEdit01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import * as TanStackTable from "@tanstack/react-table"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
} from "@tanstack/react-table"
import * as TanStackVirtual from "@tanstack/react-virtual"
import { useParams } from "next/navigation"
import { useQueryState } from "nuqs"
import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  useBanMember,
  useImpersonateUser,
  useMembers,
  usePendingInvitations,
  useResendInvitation,
  useRevokeInvitation,
  useRevokeSessions,
  useUnbanMember,
} from "../hooks/use-org"
import { BulkInviteModal } from "./bulk-invite-modal"
import { EditMemberModal, type MemberProps } from "./edit-member-modal"
import { InviteMemberModal } from "./invite-member-modal"

type Member = {
  id: string
  user: {
    id: string
    name?: string | null
    email: string
    image?: string | null
    banned: boolean
    _count?: {
      roleAssignments: number
    }
    roleAssignments?: Array<{
      role: {
        name: string
      }
    }>
  }
  role: string
}

const columnHelper = createColumnHelper<Member>()
const coreRowModelFactory = getCoreRowModel<Member>()

export function MembersTable() {
  const [search, setSearch] = useQueryState("search", { defaultValue: "" })
  const [role, setRole] = useQueryState("role", { defaultValue: "" })
  const [status, setStatus] = useQueryState("status", { defaultValue: "" })
  const [isBulkInviteOpen, setIsBulkInviteOpen] = useState(false)
  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("members")

  const { hasPermission } = usePermissions()
  const canInviteMembers = hasPermission("member:invite")

  // State for Role Assignment Modal
  const [assignmentModal, setAssignmentModal] = useState<{
    isOpen: boolean
    userId: string
    userName: string
  }>({
    isOpen: false,
    userId: "",
    userName: "",
  })
  const [editModal, setEditModal] = useState<{
    isOpen: boolean
    member: MemberProps | null
  }>({
    isOpen: false,
    member: null,
  })

  const params = useParams()
  const orgSlug = (params?.orgSlug as string) || undefined
  const { data: session } = authClient.useSession()
  const { data: activeOrganization } = authClient.useActiveOrganization()

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
  } = useMembers({ search, role, status, orgSlug })

  const banMutation = useBanMember()
  const unbanMutation = useUnbanMember()
  const revokeMutation = useRevokeSessions()
  const impersonateMutation = useImpersonateUser()

  const flatData = useMemo(() => {
    const list = [...(data?.pages.flatMap((page) => page.members) || [])]

    // If the org owner / session user is missing from list, include them
    if (
      session?.user &&
      !list.some(
        (m) =>
          m.userId === session.user.id ||
          m.user?.id === session.user.id ||
          m.id === session.user.id
      )
    ) {
      list.unshift({
        id: `owner-${session.user.id}`,
        userId: session.user.id,
        role: "Owner",
        user: {
          id: session.user.id,
          name: session.user.name || "Owner",
          email: session.user.email || "",
          image: session.user.image || null,
          banned: false,
          roleAssignments: [],
        },
      } as unknown as Member)
    }

    return list
  }, [data, session?.user])

  const columns = useMemo(
    () => [
      columnHelper.accessor("user", {
        header: "User",
        size: 350,
        cell: (info) => {
          const member = info.row.original
          const user = info.getValue() ||
            member.user || {
              id: member.id,
              name: (member as unknown as { name?: string }).name || "Member",
              email: (member as unknown as { email?: string }).email || "",
              image: (member as unknown as { image?: string }).image || null,
            }
          const userName =
            user.name ||
            (member as unknown as { name?: string }).name ||
            "Member"
          const userEmail =
            user.email || (member as unknown as { email?: string }).email || ""
          const userImage =
            user.image ||
            (member as unknown as { image?: string }).image ||
            (member as unknown as { avatar?: string }).avatar ||
            ""
          const userInitials = (userName.slice(0, 2) || "ME").toUpperCase()

          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={userImage} />
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-foreground">
                  {userName}
                </span>
                <span className="text-xs text-muted-foreground">
                  {userEmail}
                </span>
              </div>
            </div>
          )
        },
      }),
      columnHelper.accessor("role", {
        header: "Roles",
        size: 400,
        cell: (info) => {
          const member = info.row.original
          const user =
            member.user ||
            (member as unknown as {
              user?: {
                id?: string
                name?: string
                roleAssignments?: Array<{ role: { name: string } }>
              }
            })
          const roles = user?.roleAssignments || []
          const memberRole = member.role || "Member"

          return (
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                className="h-8 shrink-0 gap-2 text-xs"
                onClick={() => {
                  setAssignmentModal({
                    isOpen: true,
                    userId: user?.id || member.id,
                    userName: user?.name || "User",
                  })
                }}
              >
                <HugeiconsIcon
                  icon={Shield01Icon}
                  className="h-3.5 w-3.5 text-muted-foreground"
                />
                Manage Roles
              </Button>
              {roles.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {roles.slice(0, 2).map((assignment, index) => (
                    <Badge key={index} variant="default" className="capitalize">
                      {assignment.role.name.replace(/_/g, " ")}
                    </Badge>
                  ))}
                  {roles.length > 2 && (
                    <Badge variant="default">+{roles.length - 2} more</Badge>
                  )}
                </div>
              ) : (
                <Badge variant="secondary" className="capitalize">
                  {memberRole.replace(/_/g, " ")}
                </Badge>
              )}
            </div>
          )
        },
      }),
      columnHelper.accessor("user.banned", {
        header: "Status",
        size: 150,
        cell: (info) => {
          const isBanned = info.getValue()
          return (
            <Badge variant={isBanned ? "destructive" : "secondary"}>
              {isBanned ? "Banned" : "Active"}
            </Badge>
          )
        },
      }),
      columnHelper.display({
        id: "actions",
        size: 80,
        cell: (info) => {
          const member = info.row.original
          const user = member.user

          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" className="h-8 w-8 p-0" />}
              >
                <HugeiconsIcon icon={MoreHorizontalIcon} className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={() => setEditModal({ isOpen: true, member })}
                  >
                    <HugeiconsIcon
                      icon={UserEdit01Icon}
                      className="mr-2 h-4 w-4"
                    />
                    Edit User
                  </DropdownMenuItem>
                  {user.banned ? (
                    <DropdownMenuItem
                      onClick={() => {
                        unbanMutation.mutate(user.id, {
                          onSuccess: () => {
                            toast.success("User unbanned")
                            refetch()
                          },
                        })
                      }}
                    >
                      <HugeiconsIcon
                        icon={Shield01Icon}
                        className="mr-2 h-4 w-4"
                      />{" "}
                      Unban
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => {
                        banMutation.mutate(
                          { userId: user.id },
                          {
                            onSuccess: () => {
                              toast.success("User banned")
                            },
                          }
                        )
                      }}
                    >
                      <HugeiconsIcon
                        icon={UserBlock01Icon}
                        className="mr-2 h-4 w-4"
                      />{" "}
                      Ban
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    onClick={() => {
                      revokeMutation.mutate(user.id, {
                        onSuccess: () => toast.success("Sessions revoked"),
                      })
                    }}
                  >
                    <HugeiconsIcon icon={StopIcon} className="mr-2 h-4 w-4" />{" "}
                    Revoke Sessions
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => {
                      impersonateMutation.mutate(user.id, {
                        onSuccess: () => {
                          toast.success("Impersonation started")
                          window.location.reload() // Reload to pick up new session token
                        },
                      })
                    }}
                  >
                    <HugeiconsIcon icon={Key01Icon} className="mr-2 h-4 w-4" />{" "}
                    Impersonate
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      }),
    ],
    [banMutation, unbanMutation, revokeMutation, impersonateMutation, refetch]
  )

  const { useReactTable: useTable } = { ...TanStackTable }
  const table = useTable({
    data: flatData,
    columns,
    getCoreRowModel: coreRowModelFactory,
  })

  const parentRef = useRef<HTMLDivElement>(null)

  const rows = table.getRowModel().rows

  const { useVirtualizer: useVirt } = { ...TanStackVirtual }
  const rowVirtualizer = useVirt({
    count: hasNextPage ? rows.length + 5 : rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 73,
    overscan: 20,
  })

  const virtualItems = rowVirtualizer.getVirtualItems()

  useEffect(() => {
    const [lastItem] = [...virtualItems].reverse()

    if (!lastItem) {
      return
    }

    if (
      lastItem.index >= rows.length - 1 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage()
    }
  }, [
    hasNextPage,
    fetchNextPage,
    rows.length,
    isFetchingNextPage,
    virtualItems,
  ])

  const paddingTop = virtualItems.length > 0 ? virtualItems[0]?.start || 0 : 0
  const paddingBottom =
    virtualItems.length > 0
      ? rowVirtualizer.getTotalSize() -
        (virtualItems[virtualItems.length - 1]?.end || 0)
      : 0

  const handleReset = () => {
    setSearch("")
    setRole("")
    setStatus("")
  }

  const hasFilters = search || role || status

  return (
    <Tabs
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full space-y-6"
    >
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border pb-px sm:flex-row sm:items-center">
        <TabsList variant="line" className="gap-6 bg-transparent p-0">
          <TabsTrigger
            value="members"
            className="rounded-none px-1 pb-3 text-sm font-semibold"
          >
            Active Members
          </TabsTrigger>
          <TabsTrigger
            value="invitations"
            className="rounded-none px-1 pb-3 text-sm font-semibold"
          >
            Pending Invitations
          </TabsTrigger>
        </TabsList>

        {canInviteMembers && (
          <div className="flex items-center gap-2 pb-2 sm:pb-0">
            <Button variant="outline" onClick={() => setIsBulkInviteOpen(true)}>
              <HugeiconsIcon
                icon={LeftToRightListBulletIcon}
                className="mr-2 h-4 w-4"
              />
              Bulk Invite
            </Button>
            <Button onClick={() => setIsInviteOpen(true)}>
              <HugeiconsIcon icon={UserAdd01Icon} className="mr-2 h-4 w-4" />
              Invite Member
            </Button>
          </div>
        )}
      </div>

      <TabsContent value="members" className="space-y-4 outline-none">
        {activeTab === "members" && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search users..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-64"
                />

                <Combobox
                  items={ROLES}
                  value={role}
                  onValueChange={(value) => setRole(value || "")}
                >
                  <ComboboxInput
                    placeholder="Select a role"
                    className="w-full"
                  />

                  <ComboboxContent>
                    <ComboboxEmpty>No roles found.</ComboboxEmpty>

                    <ComboboxList>
                      {(item) => (
                        <ComboboxItem key={item.value} value={item.value}>
                          {item.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>

                <Select
                  value={status}
                  onValueChange={(value) => setStatus(value || "")}
                >
                  <SelectTrigger id="status">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="banned">Banned</SelectItem>
                  </SelectContent>
                </Select>

                {hasFilters && (
                  <Button
                    variant="ghost"
                    onClick={handleReset}
                    className="h-10 px-3"
                  >
                    <HugeiconsIcon
                      icon={Cancel01Icon}
                      className="mr-2 h-4 w-4"
                    />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {isLoading && flatData.length === 0 ? (
              <div className="relative h-[calc(100vh-300px)] min-h-100 overflow-hidden rounded-md border">
                <table className="w-full table-fixed text-left text-sm">
                  <thead className="border-b border-border/50 bg-background">
                    <tr>
                      <th
                        className="h-10 px-4 align-middle"
                        style={{ width: 350 }}
                      >
                        <Skeleton className="h-4 w-16" />
                      </th>
                      <th
                        className="h-10 px-4 align-middle"
                        style={{ width: 400 }}
                      >
                        <Skeleton className="h-4 w-16" />
                      </th>
                      <th
                        className="h-10 px-4 align-middle"
                        style={{ width: 150 }}
                      >
                        <Skeleton className="h-4 w-16" />
                      </th>
                      <th
                        className="h-10 px-4 text-right align-middle"
                        style={{ width: 80 }}
                      >
                        <Skeleton className="ml-auto h-4 w-12" />
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td className="p-4 align-middle">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-8 rounded-full" />
                            <div className="flex flex-col gap-1.5">
                              <Skeleton className="h-4 w-32" />
                              <Skeleton className="h-3 w-40" />
                            </div>
                          </div>
                        </td>
                        <td className="p-4 align-middle">
                          <div className="flex items-center gap-3">
                            <Skeleton className="h-8 w-24" />
                            <Skeleton className="h-6 w-20 rounded-md" />
                          </div>
                        </td>
                        <td className="p-4 align-middle">
                          <Skeleton className="h-6 w-16 rounded-full" />
                        </td>
                        <td className="p-4 text-right align-middle">
                          <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : flatData.length === 0 ? (
              <Empty className="my-8">
                <EmptyTitle>No members found</EmptyTitle>
                <EmptyDescription>
                  There are no members matching your current filters.
                </EmptyDescription>
              </Empty>
            ) : (
              <div
                ref={parentRef}
                className="relative h-[calc(100vh-300px)] min-h-100 scrollbar-thin scrollbar-thumb-border/40 scrollbar-track-transparent overflow-auto rounded-md border"
              >
                <table className="w-full min-w-[980px] table-fixed text-left text-sm">
                  <thead className="sticky top-0 z-10 border-b border-border/50 bg-background">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <th
                            key={header.id}
                            style={{ width: header.getSize() }}
                            className="h-10 px-4 align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {paddingTop > 0 && (
                      <tr>
                        <td
                          style={{ height: `${paddingTop}px` }}
                          colSpan={columns.length}
                        />
                      </tr>
                    )}
                    {virtualItems.map((virtualRow) => {
                      const isLoaderRow = virtualRow.index > rows.length - 1
                      const row = rows[virtualRow.index]

                      if (isLoaderRow) {
                        return (
                          <tr
                            key={`loader-${virtualRow.index}`}
                            className="h-14"
                          >
                            <td className="p-4 align-middle">
                              <div className="flex items-center gap-3">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div className="flex flex-col gap-1.5">
                                  <Skeleton className="h-4 w-32" />
                                  <Skeleton className="h-3 w-40" />
                                </div>
                              </div>
                            </td>
                            <td className="p-4 align-middle">
                              <div className="flex items-center gap-3">
                                <Skeleton className="h-8 w-24" />
                                <Skeleton className="h-6 w-20 rounded-md" />
                              </div>
                            </td>
                            <td className="p-4 align-middle">
                              <Skeleton className="h-6 w-16 rounded-full" />
                            </td>
                            <td className="p-4 text-right align-middle">
                              <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                            </td>
                          </tr>
                        )
                      }

                      return (
                        <tr
                          key={row.id}
                          data-index={virtualRow.index}
                          ref={rowVirtualizer.measureElement}
                          className="transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                        >
                          {row.getVisibleCells().map((cell) => (
                            <td key={cell.id} className="p-4 align-middle">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                    {paddingBottom > 0 && (
                      <tr>
                        <td
                          style={{ height: `${paddingBottom}px` }}
                          colSpan={columns.length}
                        />
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </TabsContent>

      <TabsContent value="invitations" className="space-y-4 outline-none">
        <PendingInvitationsList
          canInviteMembers={canInviteMembers}
          onInviteClick={() => setIsInviteOpen(true)}
        />
      </TabsContent>

      <BulkInviteModal
        open={isBulkInviteOpen}
        onOpenChange={setIsBulkInviteOpen}
        onSuccess={() => refetch()}
      />

      <InviteMemberModal
        open={isInviteOpen}
        onOpenChange={setIsInviteOpen}
        onSuccess={() => refetch()}
      />

      <RoleAssignmentModal
        userId={assignmentModal.userId}
        userName={assignmentModal.userName}
        organizationId={activeOrganization?.id || ""}
        open={assignmentModal.isOpen}
        onOpenChange={(open) =>
          setAssignmentModal((prev) => ({ ...prev, isOpen: open }))
        }
      />

      <EditMemberModal
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ isOpen: false, member: null })}
        member={editModal.member}
      />
    </Tabs>
  )
}

function PendingInvitationsList({
  canInviteMembers,
  onInviteClick,
}: {
  canInviteMembers: boolean
  onInviteClick: () => void
}) {
  const params = useParams()
  const orgSlug = (params?.orgSlug as string) || undefined
  const { data: invitations, isLoading } = usePendingInvitations(orgSlug)
  const revokeMutation = useRevokeInvitation()
  const resendMutation = useResendInvitation()

  const handleRevoke = (id: string) => {
    revokeMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Invitation revoked successfully")
      },
      onError: (error) => {
        const responseError = error as { message?: string }
        toast.error(responseError.message || "Failed to revoke invitation")
      },
    })
  }

  const handleResend = (id: string) => {
    resendMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Invitation resent successfully")
      },
      onError: (error) => {
        const responseError = error as { message?: string }
        toast.error(responseError.message || "Failed to resend invitation")
      },
    })
  }

  if (isLoading) {
    return (
      <div className="relative overflow-auto rounded-md border">
        <table className="w-full min-w-[600px] table-fixed text-left text-sm">
          <thead className="border-b border-border/50 bg-background">
            <tr>
              <th className="h-10 px-4 align-middle" style={{ width: "30%" }}>
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="h-10 px-4 align-middle" style={{ width: "25%" }}>
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="h-10 px-4 align-middle" style={{ width: "20%" }}>
                <Skeleton className="h-4 w-16" />
              </th>
              <th className="h-10 px-4 align-middle" style={{ width: "15%" }}>
                <Skeleton className="h-4 w-16" />
              </th>
              <th
                className="h-10 px-4 text-right align-middle"
                style={{ width: "10%" }}
              >
                <Skeleton className="ml-auto h-4 w-16" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                <td className="p-4 align-middle">
                  <Skeleton className="h-4 w-48" />
                </td>
                <td className="p-4 align-middle">
                  <Skeleton className="h-6 w-20 rounded-full" />
                </td>
                <td className="p-4 align-middle">
                  <Skeleton className="h-6 w-16 rounded-full" />
                </td>
                <td className="p-4 align-middle">
                  <Skeleton className="h-4 w-24" />
                </td>
                <td className="p-4 text-right align-middle">
                  <Skeleton className="ml-auto h-8 w-16" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (!invitations || invitations.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center border-dashed p-12 text-center shadow-none">
        <Empty>
          <EmptyHeader>
            <EmptyMedia>
              <IconStack aria-hidden="true" className="h-24 w-22 text-primary">
                <HugeiconsIcon
                  icon={AddTeamIcon}
                  className="mx-auto mb-2 h-8 w-8 text-muted-foreground"
                />
              </IconStack>
            </EmptyMedia>
            <EmptyTitle>No pending invitations.</EmptyTitle>
            <EmptyDescription>
              There are no members matching your current filters.
            </EmptyDescription>
          </EmptyHeader>

          {canInviteMembers && (
            <EmptyDescription>
              <Button
                variant="outline-default"
                className="mt-4 h-8 text-xs font-semibold"
                onClick={onInviteClick}
              >
                Invite Members
              </Button>
            </EmptyDescription>
          )}
        </Empty>
      </Card>
    )
  }

  return (
    <div className="rounded-md border">
      <table className="w-full table-fixed text-left text-sm">
        <thead className="border-b border-border/50 bg-background">
          <tr>
            <th
              className="h-10 px-4 align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              style={{ width: "30%" }}
            >
              Email
            </th>
            <th
              className="h-10 px-4 align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              style={{ width: "25%" }}
            >
              Role
            </th>
            <th
              className="h-10 px-4 align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              style={{ width: "20%" }}
            >
              Status
            </th>
            <th
              className="h-10 px-4 align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              style={{ width: "15%" }}
            >
              Sent At
            </th>
            <th
              className="h-10 px-4 text-right align-middle text-xs font-semibold tracking-wider text-muted-foreground uppercase"
              style={{ width: "10%" }}
            >
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {invitations.map(
            (invite: {
              id: string
              email: string
              role?: string
              status: string
              createdAt: string
            }) => (
              <tr
                key={invite.id}
                className="transition-colors hover:bg-muted/50"
              >
                <td className="p-4 align-middle font-medium">{invite.email}</td>
                <td className="p-4 align-middle">
                  <Badge variant="default" className="capitalize">
                    {invite.role?.replace("_", " ")}
                  </Badge>
                </td>
                <td className="p-4 align-middle">
                  <Badge variant="secondary" className="capitalize">
                    {invite.status}
                  </Badge>
                </td>
                <td className="p-4 align-middle text-muted-foreground">
                  {formatDateTime(invite.createdAt)}
                </td>
                <td className="p-4 text-right align-middle">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" className="h-8 w-8 p-0" />
                      }
                    >
                      <HugeiconsIcon
                        icon={MoreVerticalIcon}
                        className="h-4 w-4"
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuGroup>
                        <DropdownMenuItem
                          disabled={resendMutation.isPending}
                          onClick={() => handleResend(invite.id)}
                        >
                          Resend
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          disabled={revokeMutation.isPending}
                          onClick={() => handleRevoke(invite.id)}
                        >
                          Revoke
                        </DropdownMenuItem>
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  )
}
