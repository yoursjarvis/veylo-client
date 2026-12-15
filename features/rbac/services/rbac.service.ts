import { axiosInstance } from "@/lib/axios"
import type {
  CreateRoleRequest,
  UpdateRoleRequest,
  AssignRoleRequest,
  UpsertUserOverridesRequest,
} from "@/types/api-types"

export interface Permission {
  id: string
  resource: string
  action: string
  module: string
  description: string
}

export interface RoleUser {
  id: string
  name: string
  avatarUrl?: string
}

export interface Role {
  id: string
  name: string
  description?: string | null
  organizationId: string | null
  isSystemDefault: boolean
  bypassPermissions?: boolean
  level?: number
  permissions: {
    roleId: string
    permissionId: string
    permission: Permission
  }[]
  users: RoleUser[]
  userCount: number
}

export interface UserPermissionOverride {
  id: string
  userId: string
  organizationId: string
  permissionId: string
  scopeType: string
  scopeId: string
  effect: "ALLOW" | "DENY"
  permission: Permission
}

export interface EffectivePermissionEntry {
  permissionId: string
  code: string
  module: string
  resource: string
  action: string
  description: string | null
  effective: boolean
  sources: string[]
  override: "ALLOW" | "DENY" | null
}

export interface EffectivePermissionsBreakdown {
  isOwner: boolean
  hasBypassRole: boolean
  permissions: EffectivePermissionEntry[]
}

export interface UserModuleAccess {
  hasPmAccess: boolean
  hasHrmsAccess: boolean
  hasHiringAccess: boolean
  orgModules: {
    isPmEnabled: boolean
    isHrmsEnabled: boolean
    isHiringEnabled: boolean
  }
}

interface RawRoleAssignmentUser {
  id: string
  name: string
  image?: string | null
}

interface RawRoleAssignment {
  user?: RawRoleAssignmentUser | null
}

interface RawRoleResponse extends Omit<Role, "users" | "userCount"> {
  assignments?: RawRoleAssignment[]
  _count?: {
    assignments?: number
  }
  users?: RoleUser[]
  userCount?: number
}

export interface RoleAssignment {
  id: string
  userId: string
  roleId: string
  scopeType: "ORGANIZATION" | "PROJECT" | "DEPARTMENT"
  scopeId: string
  assignedAt: string
}

export interface PaginatedRoles {
  data: Role[]
  nextCursor?: string
  totalCount: number
}

export const rbacService = {
  getPermissions: async (): Promise<Permission[]> => {
    const { data } = await axiosInstance.get("/rbac/permissions")
    return data.data
  },

  getOrganizationRoles: async (
    orgId: string,
    params?: { search?: string; limit?: number; cursor?: string }
  ): Promise<PaginatedRoles> => {
    const { data: axiosResponse } = await axiosInstance.get(
      `/rbac/organizations/${orgId}/roles`,
      {
        params: { search: params?.search || undefined },
      }
    )
    const rawRoles: RawRoleResponse[] = axiosResponse.data || []

    let roles: Role[] = rawRoles.map((r) => {
      let users: RoleUser[] = []
      let userCount = 0

      if (r.assignments) {
        users = r.assignments
          .filter((a): a is { user: RawRoleAssignmentUser } => Boolean(a.user))
          .map((a) => ({
            id: a.user.id,
            name: a.user.name,
            avatarUrl: a.user.image || undefined,
          }))
        userCount = r._count?.assignments ?? users.length
      }

      return {
        ...r,
        users,
        userCount,
      }
    })

    if (params?.search) {
      const s = params.search.toLowerCase()
      roles = roles.filter((r) => r.name.toLowerCase().includes(s))
    }

    const limit = params?.limit || 10
    const startIndex = params?.cursor
      ? roles.findIndex((r) => r.id === params.cursor) + 1
      : 0
    const endIndex = startIndex + limit

    const data = roles.slice(startIndex, endIndex)
    const nextCursor =
      endIndex < roles.length ? data[data.length - 1]?.id : undefined

    return {
      data,
      nextCursor,
      totalCount: roles.length,
    }
  },

  createRole: async (payload: CreateRoleRequest): Promise<Role> => {
    const { data } = await axiosInstance.post("/rbac/roles", payload)
    return data.data
  },

  updateRolePermissions: async (
    roleId: string,
    payload: UpdateRoleRequest
  ): Promise<Role> => {
    const { data } = await axiosInstance.put(`/rbac/roles/${roleId}`, payload)
    return data.data
  },

  deleteRole: async (roleId: string): Promise<void> => {
    await axiosInstance.delete(`/rbac/roles/${roleId}`)
  },

  updateRoleHierarchy: async (payload: {
    roleIds: string[]
    organizationId: string
  }): Promise<void> => {
    await axiosInstance.put("/rbac/roles/hierarchy", payload)
  },

  assignRoleToUser: async (
    payload: AssignRoleRequest
  ): Promise<RoleAssignment[]> => {
    const { data } = await axiosInstance.post("/rbac/assignments", payload)
    return data.data
  },

  removeRoleAssignment: async (assignmentId: string): Promise<void> => {
    await axiosInstance.delete(`/rbac/assignments/${assignmentId}`)
  },

  getUserAssignments: async (
    userId: string,
    scopeType?: string,
    scopeId?: string
  ): Promise<RoleAssignment[]> => {
    const { data } = await axiosInstance.get(`/rbac/assignments`, {
      params: { userId, scopeType, scopeId },
    })
    return data.data
  },

  cloneRole: async (
    roleId: string,
    payload: { name: string; organizationId: string }
  ): Promise<Role> => {
    const { data } = await axiosInstance.post(
      `/rbac/roles/${roleId}/clone`,
      payload
    )
    return data.data
  },

  resetRoleToDefault: async (roleId: string): Promise<Role> => {
    const { data } = await axiosInstance.post(`/rbac/roles/${roleId}/reset`)
    return data.data
  },

  getUserOverrides: async (
    userId: string,
    organizationId: string,
    scopeType?: string,
    scopeId?: string
  ): Promise<UserPermissionOverride[]> => {
    const { data } = await axiosInstance.get("/rbac/overrides", {
      params: { userId, organizationId, scopeType, scopeId },
    })
    return data.data
  },

  upsertUserOverrides: async (
    payload: UpsertUserOverridesRequest
  ): Promise<UserPermissionOverride[]> => {
    const { data } = await axiosInstance.put("/rbac/overrides", payload)
    return data.data
  },

  getEffectivePermissionsBreakdown: async (
    userId: string,
    organizationId: string,
    projectId?: string
  ): Promise<EffectivePermissionsBreakdown> => {
    const { data } = await axiosInstance.get("/rbac/effective-permissions", {
      params: { userId, organizationId, projectId },
    })
    return data.data
  },

  getOrgRbacPolicy: async (
    orgId: string
  ): Promise<{ allowAssigneeTaskUpdate: boolean }> => {
    const { data } = await axiosInstance.get(
      `/rbac/organizations/${orgId}/policy`
    )
    return data.data
  },

  updateOrgRbacPolicy: async (
    orgId: string,
    allowAssigneeTaskUpdate: boolean
  ): Promise<{ allowAssigneeTaskUpdate: boolean }> => {
    const { data } = await axiosInstance.put(
      `/rbac/organizations/${orgId}/policy`,
      { allowAssigneeTaskUpdate }
    )
    return data.data
  },

  getUserModuleAccess: async (
    orgId: string,
    userId: string
  ): Promise<UserModuleAccess> => {
    const { data } = await axiosInstance.get(
      `/rbac/organizations/${orgId}/members/${userId}/access`
    )
    return data.data
  },

  updateUserModuleAccess: async (
    orgId: string,
    userId: string,
    payload: {
      hasPmAccess?: boolean
      hasHrmsAccess?: boolean
      hasHiringAccess?: boolean
    }
  ): Promise<{
    hasPmAccess: boolean
    hasHrmsAccess: boolean
    hasHiringAccess: boolean
  }> => {
    const { data } = await axiosInstance.put(
      `/rbac/organizations/${orgId}/members/${userId}/access`,
      payload
    )
    return data.data
  },
}
