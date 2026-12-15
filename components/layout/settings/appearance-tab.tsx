"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "@/components/theme-provider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

export function AppearanceTab() {
  const { theme, setTheme } = useTheme()

  const themes = [
    { id: "light", label: "Light", icon: Sun },
    { id: "dark", label: "Dark", icon: Moon },
    { id: "system", label: "System", icon: Monitor },
  ]

  return (
    <div className="animate-in space-y-6 duration-300 fade-in slide-in-from-bottom-2">
      <div>
        <h3 className="text-lg font-medium">Appearance</h3>
        <p className="text-sm text-muted-foreground">
          Customize how the application looks and feels.
        </p>
      </div>

      <div className="space-y-4">
        <Label>Theme Preference</Label>
        <RadioGroup
          value={theme}
          onValueChange={(value) =>
            setTheme(value as "dark" | "light" | "system")
          }
          className="grid grid-cols-3 gap-4"
        >
          {themes.map((item) => (
            <div key={item.id}>
              <RadioGroupItem
                value={item.id}
                id={item.id}
                className="peer sr-only"
              />
              <Label
                htmlFor={item.id}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 transition-all peer-data-[state=checked]:border-primary hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary",
                  theme === item.id && "border-primary bg-accent"
                )}
              >
                {(() => {
                  const ThemeIcon = item.icon
                  return (
                    <ThemeIcon
                      size={24}
                      className="mb-3"
                      strokeWidth={2}
                    />
                  )
                })()}
                <span className="text-sm font-medium">{item.label}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    </div>
  )
}
