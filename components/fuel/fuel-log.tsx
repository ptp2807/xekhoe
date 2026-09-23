"use client"

import { Gauge, Droplets, Wallet, TrendingDown, Fuel } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { computeFuelStats, formatVnd, formatDate, formatKm } from "@/lib/vehicles"

function Stat({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Gauge
  label: string
  value: string
  hint?: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="h-4 w-4" aria-hidden />
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-1.5 text-xl font-bold leading-none">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function FuelLog() {
  const { activeVehicle: v } = useVehicles()

  if (v.fuelKind === "electric") {
    return (
      <div className="rounded-3xl border border-border bg-card p-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
          <Fuel className="h-6 w-6" aria-hidden />
        </span>
        <p className="mt-3 text-sm font-medium">Xe này chạy điện</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Nhật ký đổ xăng chỉ áp dụng cho xe chạy xăng. Hãy chọn một xe xăng ở thanh chọn xe phía trên.
        </p>
      </div>
    )
  }

  const stats = computeFuelStats(v, v.fuelLog)
  const history = [...stats.entries].reverse()

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Stat
          icon={Fuel}
          label="Xăng ước tính còn"
          value={stats.remainingLiters !== null ? `${stats.remainingLiters.toFixed(1)} L` : "—"}
          hint={stats.percent !== null ? `~${stats.percent}% bình (${v.capacity} L)` : "Cần thêm dữ liệu"}
        />
        <Stat
          icon={Gauge}
          label="Đi tiếp được"
          value={stats.rangeKm !== null ? `~${stats.rangeKm} km` : "—"}
          hint="Dựa trên mức tiêu hao"
        />
        <Stat
          icon={TrendingDown}
          label="Mức tiêu hao TB"
          value={stats.avgPer100 !== null ? `${stats.avgPer100.toFixed(2)} L` : "—"}
          hint="Lít / 100 km"
        />
        <Stat
          icon={Wallet}
          label="Tổng chi phí"
          value={formatVnd(stats.totalCost)}
          hint={`${stats.totalLiters.toFixed(1)} L đã đổ`}
        />
      </div>

      {stats.avgPer100 === null && (
        <p className="rounded-2xl bg-accent/50 px-4 py-3 text-sm text-muted-foreground">
          Cần ít nhất <span className="font-medium text-foreground">2 lần đổ đầy bình</span> để tính
          mức tiêu hao và ước lượng xăng còn lại.
        </p>
      )}

      <div>
        <h3 className="mb-2 px-1 text-sm font-semibold">Lịch sử đổ xăng</h3>
        {history.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
            Chưa có lần đổ xăng nào. Hãy ghi lần đầu tiên phía trên.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                    <Droplets className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      {e.liters.toFixed(1)} lít
                      {e.isFull && (
                        <span className="ml-1.5 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                          Đầy bình
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(e.date)} · {formatKm(e.odometer)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatVnd(e.liters * e.pricePerLiter)}</p>
                  <p className="text-xs text-muted-foreground">{formatVnd(e.pricePerLiter)}/L</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
