"use client"

import Link from "next/link"
import { ChevronRight, ShieldCheck } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { StatusBadge } from "@/components/status-badge"
import {
  daysUntil,
  docStatus,
  formatDate,
  formatKm,
  partProgress,
  type DocStatus,
} from "@/lib/vehicles"

type Alert = {
  id: string
  label: string
  detail: string
  status: DocStatus
  order: number
}

const rank: Record<DocStatus, number> = { expired: 0, soon: 1, valid: 2 }

export function Alerts() {
  const { activeVehicle: v } = useVehicles()

  const docAlerts: Alert[] = v.documents.map((d) => {
    const status = docStatus(d.expiry)
    const days = daysUntil(d.expiry)
    let detail = formatDate(d.expiry)
    if (days !== null) {
      detail =
        days < 0
          ? `Quá hạn ${Math.abs(days)} ngày · ${formatDate(d.expiry)}`
          : `Còn ${days} ngày · ${formatDate(d.expiry)}`
    }
    return { id: "doc-" + d.id, label: d.label, detail, status, order: days ?? 99999 }
  })

  const partAlerts: Alert[] = v.parts.map((p) => {
    const { remaining, status } = partProgress(p, v.odometer)
    const detail =
      remaining <= 0
        ? `Trễ ${formatKm(Math.abs(remaining))}`
        : `Còn ${formatKm(remaining)} tới hạn`
    return { id: "part-" + p.id, label: p.label, detail, status, order: remaining }
  })

  const alerts = [...docAlerts, ...partAlerts]
    .filter((a) => a.status !== "valid")
    .sort((a, b) => rank[a.status] - rank[b.status] || a.order - b.order)
    .slice(0, 4)

  return (
    <section aria-labelledby="alerts-title" className="rounded-3xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 id="alerts-title" className="font-semibold">
          Cần chú ý
        </h3>
        <span className="text-xs text-muted-foreground">{alerts.length} mục</span>
      </div>

      {alerts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <ShieldCheck className="h-8 w-8 text-primary" aria-hidden />
          <p className="text-sm text-muted-foreground">
            Tất cả đều ổn! Xe của bạn không có mục nào sắp tới hạn.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {alerts.map((a) => (
            <li
              key={a.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-muted/50 px-3.5 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{a.label}</p>
                <p className="truncate text-xs text-muted-foreground">{a.detail}</p>
              </div>
              <StatusBadge status={a.status} />
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          href="/giay-to"
          className="flex items-center justify-between rounded-2xl border border-border px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          Xem giấy tờ
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
        </Link>
        <Link
          href="/linh-kien"
          className="flex items-center justify-between rounded-2xl border border-border px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          Bảo dưỡng
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden />
        </Link>
      </div>
    </section>
  )
}
