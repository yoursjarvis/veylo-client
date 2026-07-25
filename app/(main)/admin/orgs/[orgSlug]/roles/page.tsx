"use client"

import { RolesTable } from "@/features/rbac/components/roles-table"
import { authClient } from "@/lib/auth-client"

export default function AdminRolesPage() {
  const { data: activeOrganization, isPending } =
    authClient.useActiveOrganization()

  if (isPending) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Roles & Permissions
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage fine-grained custom roles and permission capabilities across your organization.
        </p>
      </div>

      {activeOrganization && (
        <RolesTable organizationId={activeOrganization.id} />
      )}
    </div>
  )
}
