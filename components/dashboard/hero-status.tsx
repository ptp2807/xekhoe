"use client"

import Image from "next/image"
import Link from "next/link"
import { Fuel, BatteryCharging, Zap, Plus } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { HealthRing } from "@/components/health-ring"
import { formatKm, computeFuelStats, resolveFuelLevel } from "@/lib/vehicles"
import { cn } from "@/lib/utils"

function levelColor(value: number) {
  if (value <= 20) return "stroke-destructive"
  if (value <= 40) return "stroke-chart-3"
  return "stroke-primary"
}

export function HeroStatus() {
  const { activeVehicle: v } = useVehicles()
  const isElectric = v.fuelKind === "electric"

  // For gasoline vehicles the tank level comes from a manual gauge reading if
  // set, otherwise the full-to-full estimate from the fill-up log.
  const stats = computeFuelStats(v, v.fuelLog)
  const level = resolveFuelLevel(v, stats)
  const fuelLabelSuffix = level.source === "manual" ? " (chọn tay)" : level.source === "estimate" ? " (ước tính)" : ""
  const fuelLevel = isElectric ? v.fuel : (level.percent ?? v.fuel)
  const remainingLiters = isElectric ? null : level.remainingLiters
  const rangeKm = isElectric ? v.rangeKm : (level.rangeKm ?? v.rangeKm)
  const hasEstimate = level.source === "estimate"

  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card to-accent/40 shadow-sm">
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <div>
          <p className="text-sm text-muted-foreground">{v.brand} · {v.model}</p>
          <h2 className="text-xl font-bold leading-tight">{v.name}</h2>
          <p className="mt-0.5 font-mono text-sm text-muted-foreground">{v.plate}</p>
        </div>
        <div className="relative h-20 w-28 shrink-0">
          <Image
            src={v.image || "/placeholder.svg"}
            alt={`Ảnh ${v.model}`}
            fill
            sizes="112px"
            className="object-contain"
            priority
          />
        </div>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-3 px-5 pb-3">
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 p-3">
          <HealthRing value={fuelLevel} size={104} className={levelColor(fuelLevel)}>
            <span className="text-2xl font-bold">{fuelLevel}%</span>
            <span className="text-[11px] text-muted-foreground">
              {isElectric ? "Sạc" : "Xăng"}
              {hasEstimate ? " (ước tính)" : ""}
            </span>
          </HealthRing>
          <div className="flex items-center gap-1.5 text-sm font-medium">
            {isElectric ? (
              <Zap className="h-4 w-4 text-primary" aria-hidden />
            ) : (
              <Fuel className="h-4 w-4 text-primary" aria-hidden />
            )}
            {isElectric
              ? `${v.capacity} kWh`
              : stats.remainingLiters !== null
                ? `~${stats.remainingLiters.toFixed(1)} / ${v.capacity} lít`
                : `${v.capacity} lít`}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-2xl bg-background/60 p-3">
          <HealthRing value={v.battery} size={104} className={levelColor(v.battery)}>
            <span className="text-2xl font-bold">{v.battery}%</span>
            <span className="text-[11px] text-muted-foreground">
              {isElectric ? "Pin cao áp" : "Ắc quy"}
            </span>
          </HealthRing>
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <BatteryCharging className="h-4 w-4 text-primary" aria-hidden />
            Sức khoẻ điện
          </div>
        </div>
      </div>

      {!isElectric && (
        <div className="px-5 pb-4">
          <Link
            href="/do-xang"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Ghi lần đổ xăng
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 divide-x divide-border border-t border-border">
        <div className="px-5 py-3 text-center">
          <p className="text-xs text-muted-foreground">Quãng đường còn lại</p>
          <p className={cn("text-lg font-bold", rangeKm <= 40 && "text-destructive")}>
            ~{rangeKm} km
          </p>
        </div>
        <div className="px-5 py-3 text-center">
          <p className="text-xs text-muted-foreground">Đồng hồ (ODO)</p>
          <p className="text-lg font-bold">{formatKm(v.odometer)}</p>
        </div>
      </div>
    </section>
  )
}
