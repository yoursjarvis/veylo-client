import { Layers } from "lucide-react"
import { IconStack } from "@/components/reui/icon-stack"
export function Pattern() {
  return (
    <div className="flex items-center justify-center">
      <IconStack aria-hidden="true">
        <Layers strokeWidth={2} className="size-4" />
      </IconStack>
    </div>
  )
}
