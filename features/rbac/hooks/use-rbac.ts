import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query"
import { rbacService } from "../services/rbac.service"

export const rbacKeys = {
  all: ["rbac"] as const,
  permissions: () => [...rbacKeys.all, "permissions"] as const,
  roles: (orgId: string, search?: string) =>
    [...rbacKeys.all, "roles", orgId, { search }] as const,
  assignments: (orgId: string) =>
    [...rbacKeys.all, "assignments", orgId] as const,
}

export const usePermissions = () => {
  return useQuery({
    queryKey: rbacKeys.permissions(),
    queryFn: rbacService.getPermissions,
  })
}

export const useOrganizationRoles = (orgId: string, search?: string) => {
  return useInfiniteQuery({
    queryKey: rbacKeys.roles(orgId, search),
    queryFn: ({ pageParam }) =>
      rbacService.getOrganizationRoles(orgId, {
        search,
        limit: 10,
        cursor: pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined as string | undefined,
    enabled: !!orgId,
  })
}

export const useUserAssignments = (
  userId: string,
  scopeType?: string,
  scopeId?: string
) => {
  return useQuery({
    queryKey: [...rbacKeys.all, "userAssignments", userId, scopeType, scopeId],
    queryFn: () => rbacService.getUserAssignments(userId, scopeType, scopeId),
    enabled: !!userId,
  })
}

export const useCreateRole = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: rbacService.createRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useUpdateRolePermissions = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      roleId,
      name,
      description,
      permissionIds,
      bypassPermissions,
    }: {
      roleId: string
      name?: string
      description?: string | null
      permissionIds?: string[]
      bypassPermissions?: boolean
    }) =>
      rbacService.updateRolePermissions(roleId, {
        name,
        description,
        permissionIds,
        bypassPermissions,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useDeleteRole = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: rbacService.deleteRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useUpdateRoleHierarchy = (orgId: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (roleIds: string[]) =>
      rbacService.updateRoleHierarchy({ roleIds, organizationId: orgId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useAssignRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: rbacService.assignRoleToUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rbacKeys.all })
    },
  })
}

export const useCloneRole = (orgId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ roleId, name }: { roleId: string; name: string }) =>
      rbacService.cloneRole(roleId, { name, organizationId: orgId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useResetRoleToDefault = (orgId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (roleId: string) => rbacService.resetRoleToDefault(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rbac", "roles", orgId] })
    },
  })
}

export const useUserOverrides = (
  userId: string,
  organizationId: string,
  scopeType?: string,
  scopeId?: string
) => {
  return useQuery({
    queryKey: [
      ...rbacKeys.all,
      "overrides",
      userId,
      organizationId,
      scopeType,
      scopeId,
    ],
    queryFn: () =>
      rbacService.getUserOverrides(userId, organizationId, scopeType, scopeId),
    enabled: !!userId && !!organizationId,
  })
}

export const useUpsertUserOverrides = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rbacService.upsertUserOverrides,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rbacKeys.all })
    },
  })
}

export const useEffectivePermissionsBreakdown = (
  userId: string,
  organizationId: string,
  projectId?: string
) => {
  return useQuery({
    queryKey: [
      ...rbacKeys.all,
      "effectiveBreakdown",
      userId,
      organizationId,
      projectId,
    ],
    queryFn: () =>
      rbacService.getEffectivePermissionsBreakdown(
        userId,
        organizationId,
        projectId
      ),
    enabled: !!userId && !!organizationId,
  })
}

export const useOrgRbacPolicy = (orgId: string) => {
  return useQuery({
    queryKey: [...rbacKeys.all, "policy", orgId],
    queryFn: () => rbacService.getOrgRbacPolicy(orgId),
    enabled: !!orgId,
  })
}

export const useUpdateOrgRbacPolicy = (orgId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (allowAssigneeTaskUpdate: boolean) =>
      rbacService.updateOrgRbacPolicy(orgId, allowAssigneeTaskUpdate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...rbacKeys.all, "policy", orgId] })
    },
  })
}

export const useUserModuleAccess = (orgId: string, userId: string) => {
  return useQuery({
    queryKey: [...rbacKeys.all, "moduleAccess", orgId, userId],
    queryFn: () => rbacService.getUserModuleAccess(orgId, userId),
    enabled: !!orgId && !!userId,
  })
}

export const useUpdateUserModuleAccess = (orgId: string, userId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: {
      hasPmAccess?: boolean
      hasHrmsAccess?: boolean
      hasHiringAccess?: boolean
    }) => rbacService.updateUserModuleAccess(orgId, userId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...rbacKeys.all, "moduleAccess", orgId, userId],
      })
    },
  })
}
