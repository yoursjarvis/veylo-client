"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PlusSignIcon, UserGroupIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"

export default function AdminTeamsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Cross-Functional Teams
          </h1>
          <p className="text-sm text-muted-foreground">
            Create and organize cross-functional teams for member assignment across projects.
          </p>
        </div>
        <Button className="font-semibold shadow-sm">
          <HugeiconsIcon icon={PlusSignIcon} className="mr-2 h-4 w-4" /> Create Team
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HugeiconsIcon icon={UserGroupIcon} className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground text-base">Engineering Team</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Core product development, infrastructure, and API engineering.
              </p>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4 text-xs text-muted-foreground">
            <span>8 Members</span>
            <span>Created recently</span>
          </div>
        </Card>

        <Card className="border-border/80 bg-card p-6 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HugeiconsIcon icon={UserGroupIcon} className="h-5 w-5 text-primary" />
                <h3 className="font-semibold text-foreground text-base">Product & Design</h3>
              </div>
              <p className="text-xs text-muted-foreground">
                UX research, product management, UI component systems, and design reviews.
              </p>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>
          <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4 text-xs text-muted-foreground">
            <span>4 Members</span>
            <span>Created recently</span>
          </div>
        </Card>
      </div>
    </div>
  )
}
