import {
  Award01Icon,
  BookOpen01Icon,
  Briefcase02Icon,
  ChartBarLineIcon,
  CheckmarkSquare02Icon,
  Clock01Icon,
  DashboardSquare01Icon,
  Database01Icon,
  FileDatabaseIcon,
  HelpCircleIcon,
  SecurityLockIcon,
  Target02Icon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { ReactNode } from "react"
import Image from "next/image"
import { getThumbUrl } from "@/lib/utils"
import { parseIconValue, getPresetIconEntry } from "@/components/shared/icon-picker"

export type SidebarNavItem = {
  title: string
  path?: string
  icon?: ReactNode
  isActive?: boolean
  subItems?: SidebarNavItem[]
}

export type SidebarNavGroup = {
  label?: string
  items: SidebarNavItem[]
}

export function renderSidebarProjectIcon(icon?: string | null) {
  const baseClasses =
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-border/40 text-2xs leading-none shadow-2xs font-normal"

  const parsed = parseIconValue(icon)

  if (parsed.type === "preset") {
    const entry = getPresetIconEntry(parsed.iconName)
    return (
      <span
        className={`${baseClasses}`}
        style={{ backgroundColor: parsed.bgColor }}
      >
        {entry && (
          <HugeiconsIcon
            icon={entry.icon as Parameters<typeof HugeiconsIcon>[0]["icon"]}
            className="h-4 w-4 text-white"
          />
        )}
      </span>
    )
  }

  if (parsed.type === "image") {
    const imageUrl = parsed.url.startsWith("blob:") ? parsed.url : getThumbUrl(parsed.url) || parsed.url
    return (
      <div className={`${baseClasses} relative overflow-hidden bg-background`}>
        <Image
          src={imageUrl}
          alt="Project Icon"
          fill
          className="object-cover"
          unoptimized
        />
      </div>
    )
  }

  // Fallback
  return (
    <span className={`${baseClasses} bg-secondary/50`}>
      <HugeiconsIcon icon={Briefcase02Icon} className="h-4 w-4 text-muted-foreground" />
    </span>
  )
}

export const getNavGroups = (
  workspaceSlug: string,
  hasNoWorkspaces: boolean,
  permissions: {
    canReadProjects: boolean
    isOwnerOrAdmin: boolean
    canReadRoles: boolean
    canViewAdminKpi?: boolean
    canViewMemberKpi?: boolean
    canReadTasks?: boolean
    canReadPortfolio?: boolean
    canReadOkrs?: boolean
    canReadWorkspaces?: boolean
    canReadAuditLogs?: boolean
  },
  kpiEnabled?: boolean,
  projects: any[] = []
): SidebarNavGroup[] => {
  const getPath = (route: string) =>
    workspaceSlug && workspaceSlug !== "default"
      ? `/${workspaceSlug}${route}`
      : route

  return [
    {
      label: "Your Work",
      items: [
        {
          title: "Dashboard",
          path: getPath("/dashboard"),
          icon: (
            <HugeiconsIcon
              icon={DashboardSquare01Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
        {
          title: "My Tasks",
          path: getPath("/tasks"),
          icon: (
            <HugeiconsIcon
              icon={CheckmarkSquare02Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
        {
          title: "Timesheets",
          path: getPath("/timesheets"),
          icon: (
            <HugeiconsIcon
              icon={Clock01Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
        {
          title: "Projects",
          path: getPath("/projects"),
          icon: (
            <HugeiconsIcon
              icon={Briefcase02Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
          subItems: permissions.canReadProjects
            ? projects.map((p) => ({
                title: p.title,
                path: getPath(`/projects/${p.id}`),
                icon: renderSidebarProjectIcon(p.icon),
              }))
            : undefined,
        },
        {
          title: "Goals & OKRs",
          path: getPath("/okrs"),
          icon: (
            <HugeiconsIcon
              icon={Target02Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
        {
          title: "Portfolio",
          path: getPath("/portfolio"),
          icon: (
            <HugeiconsIcon
              icon={ChartBarLineIcon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
      ].filter((item) => {
        if (hasNoWorkspaces) return false
        if (item.title === "Dashboard" || item.title === "Projects")
          return permissions.canReadProjects
        if (item.title === "My Tasks") return permissions.canReadTasks
        if (item.title === "Portfolio") return permissions.canReadPortfolio
        if (item.title === "Goals & OKRs") return permissions.canReadOkrs
        return true
      }),
    },
    {
      label: "Genernal",
      items: [
        {
          title: "KPIs",
          path: getPath("/kpi"),
          icon: (
            <HugeiconsIcon
              icon={Award01Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
        {
          title: "Manage Projects",
          path: `/manage-projects`,
          icon: (
            <HugeiconsIcon
              icon={Briefcase02Icon}
              strokeWidth={2}
              className="h-4 w-4"
            />
          ),
          isActive: false,
        },
      ].filter((item) => {
        if (item.title === "KPIs") {
          return (
            !!kpiEnabled &&
            (permissions.canViewAdminKpi || permissions.canViewMemberKpi)
          )
        }
        if (item.title === "Gamification & KPIs") return !!kpiEnabled
        if (item.title === "Manage Projects")
          return permissions.isOwnerOrAdmin || permissions.canReadProjects
        return true
      }),
    },
  ].filter((group) => group.items.length > 0)
}

export const footerNavLinks: SidebarNavItem[] = [
  {
    title: "Go To Admin",
    path: "/admin",
    icon: (
      <HugeiconsIcon
        icon={SecurityLockIcon}
        strokeWidth={2}
        className="h-4 w-4"
      />
    ),
  },
  {
    title: "Help Center",
    path: "/help",
    icon: (
      <HugeiconsIcon
        icon={HelpCircleIcon}
        strokeWidth={2}
        className="h-4 w-4"
      />
    ),
  },
  {
    title: "Documentation",
    path: "/documentation",
    icon: (
      <HugeiconsIcon
        icon={BookOpen01Icon}
        strokeWidth={2}
        className="h-4 w-4"
      />
    ),
  },
]

export const getNavLinks = (
  workspaceSlug: string,
  hasNoWorkspaces: boolean,
  permissions: {
    canReadProjects: boolean
    isOwnerOrAdmin: boolean
    canReadRoles: boolean
    canViewAdminKpi?: boolean
    canViewMemberKpi?: boolean
    canReadTasks?: boolean
    canReadPortfolio?: boolean
    canReadOkrs?: boolean
    canReadWorkspaces?: boolean
    canReadAuditLogs?: boolean
  },
  kpiEnabled?: boolean,
  projects: any[] = []
): SidebarNavItem[] => [
  ...getNavGroups(
    workspaceSlug,
    hasNoWorkspaces,
    permissions,
    kpiEnabled,
    projects
  ).flatMap((group) =>
    group.items.flatMap((item) =>
      item.subItems?.length ? [item, ...item.subItems] : [item]
    )
  ),
  ...footerNavLinks,
]
