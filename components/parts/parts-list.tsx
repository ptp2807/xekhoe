"use client"

import { Wrench, Gauge } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { StatusBadge } from "@/components/status-badge"
import { formatKm, partProgress } from "@/lib/vehicles"
import { cn } from "@/lib/utils"

export function PartsList() {
  const { activeVehicle: v } = useVehicles()

  const parts = v.parts
    .map((p) => ({ part: p, ...partProgress(p, v.odometer) }))
    .sort((a, b) => a.remaining - b.remaining)

  return (
    <section aria-label="Danh sách linh kiện" className="space-y-3">
      <div className="flex items-center justify-between rounded-2xl bg-muted/60 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Gauge className="h-4 w-4" aria-hidden />
          Số km hiện tại
        </span>
        <span className="font-semibold">{formatKm(v.odometer)}</span>
      </div>

      {parts.map(({ part, ratio, remaining, status }) => {
        const barColor =
          status === "expired"
            ? "bg-destructive"
            : status === "soon"
              ? "bg-chart-3"
              : "bg-primary"
        return (
          <article key={part.id} className="rounded-3xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Wrench className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold leading-tight">{part.label}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Định kỳ mỗi {formatKm(part.intervalKm)}
                  </p>
                </div>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all", barColor)}
                  style={{ width: `${Math.round(ratio * 100)}%` }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-xs text-muted-foreground">
                <span>Lần cuối: {formatKm(part.lastServiceKm)}</span>
                <span className={cn("font-medium", status !== "valid" && "text-foreground")}>
                  {remaining <= 0
                    ? `Trễ ${formatKm(Math.abs(remaining))}`
                    : `Còn ${formatKm(remaining)}`}
                </span>
              </div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
