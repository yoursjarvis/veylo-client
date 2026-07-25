"use client"

import { MembersTable } from "@/features/org/components/members-table"

export default function AdminMembersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Organization Members
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage member invitations, assigned roles, and access across your organization.
        </p>
      </div>
      <MembersTable />
    </div>
  )
}
