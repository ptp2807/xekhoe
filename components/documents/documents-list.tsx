"use client"

import { FileText, Plus } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { StatusBadge } from "@/components/status-badge"
import { daysUntil, docStatus, formatDate } from "@/lib/vehicles"

export function DocumentsList() {
  const { activeVehicle: v } = useVehicles()

  const docs = [...v.documents].sort((a, b) => {
    const da = daysUntil(a.expiry)
    const db = daysUntil(b.expiry)
    if (da === null) return 1
    if (db === null) return -1
    return da - db
  })

  return (
    <section aria-label="Danh sách giấy tờ" className="space-y-3">
      {docs.map((d) => {
        const status = docStatus(d.expiry)
        const days = daysUntil(d.expiry)
        return (
          <article key={d.id} className="rounded-3xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <FileText className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold leading-tight">{d.label}</p>
                  {d.note && (
                    <p className="mt-0.5 text-xs font-medium text-primary">{d.note}</p>
                  )}
                </div>
              </div>
              <StatusBadge status={status} />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-sm">
              <span className="text-muted-foreground">Hạn</span>
              <span className="font-medium">
                {formatDate(d.expiry)}
                {days !== null && (
                  <span className="ml-1.5 text-muted-foreground">
                    ({days < 0 ? `trễ ${Math.abs(days)} ngày` : `còn ${days} ngày`})
                  </span>
                )}
              </span>
            </div>
          </article>
        )
      })}

      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-border py-4 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
      >
        <Plus className="h-4 w-4" aria-hidden />
        Thêm giấy tờ / nhắc hạn
      </button>
    </section>
  )
}
