import { CircleCheck, Clock, CircleAlert } from "lucide-react"
import type { DocStatus } from "@/lib/vehicles"
import { cn } from "@/lib/utils"

const config: Record<DocStatus, { label: string; icon: typeof CircleCheck; className: string }> = {
  valid: {
    label: "Còn hạn",
    icon: CircleCheck,
    className: "bg-primary/10 text-primary",
  },
  soon: {
    label: "Sắp hết",
    icon: Clock,
    className: "bg-chart-3/15 text-chart-3",
  },
  expired: {
    label: "Quá hạn",
    icon: CircleAlert,
    className: "bg-destructive/10 text-destructive",
  },
}

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: DocStatus
  label?: string
  className?: string
}) {
  const c = config[status]
  const Icon = c.icon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        c.className,
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label ?? c.label}
    </span>
  )
}
