"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function AdminAppsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Module Marketplace & Subscriptions
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage system module licensing, workspace feature sets, and subscriptions for your organization.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-lg font-bold text-foreground">
              Project Management (PM)
            </h2>
            <Badge variant="default" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              Active
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Agile project tracking, sprints, Kanban boards, portfolio management, and cross-team roadmaps.
          </p>
          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
            <span className="text-2xs font-semibold text-muted-foreground uppercase">Included in Tier</span>
            <Button size="sm" variant="outline" className="h-8 text-xs font-semibold">
              Configure Module
            </Button>
          </div>
        </Card>

        <Card className="border-border/80 bg-card p-6 shadow-sm opacity-80">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-lg font-bold text-foreground">
              HRMS Workspace
            </h2>
            <Badge variant="secondary">Inactive</Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Employee directory management, leave approvals, attendance tracking, and organization charts.
          </p>
          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
            <span className="text-2xs font-semibold text-muted-foreground uppercase">Optional Addon</span>
            <Button size="sm" variant="default" className="h-8 text-xs font-semibold">
              Enable Module
            </Button>
          </div>
        </Card>

        <Card className="border-border/80 bg-card p-6 shadow-sm opacity-80">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-lg font-bold text-foreground">
              Hiring & ATS
            </h2>
            <Badge variant="secondary">Inactive</Badge>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Recruitment pipelines, candidate tracking, job posts, and automated offer letter generation.
          </p>
          <div className="mt-6 pt-4 border-t border-border/50 flex items-center justify-between">
            <span className="text-2xs font-semibold text-muted-foreground uppercase">Optional Addon</span>
            <Button size="sm" variant="default" className="h-8 text-xs font-semibold">
              Enable Module
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
