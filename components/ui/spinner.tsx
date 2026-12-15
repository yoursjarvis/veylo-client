import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
function Spinner({
  className,
  strokeWidth,
  ...props
}: React.ComponentProps<"svg">) {
  return (
    <Loader2
      strokeWidth={Number(strokeWidth ?? 2)}
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
