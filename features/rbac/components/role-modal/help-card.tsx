"use client"

import { Info } from "lucide-react"
import { Card } from "@/components/ui/card"
export function HelpCard() {
  return (
    <Card className="space-y-2 border-primary/10 bg-primary/5 p-4">
      <div className="flex items-center gap-2 text-primary">
        <Info className="h-4 w-4" />
        <span className="text-sm font-semibold">Need help?</span>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Roles let you group permissions so access can be assigned consistently
        across your workspace. Custom roles allow you to define precise access
        levels for different team members.
      </p>
    </Card>
  )
}
