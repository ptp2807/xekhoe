"use client"

import Image from "next/image"
import { BadgeCheck, Bike, Car } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { formatKm } from "@/lib/vehicles"

export function VehicleProfile() {
  const { activeVehicle: v } = useVehicles()
  const Icon = v.kind === "car" ? Car : Bike

  const rows: { label: string; value: string }[] = [
    { label: "Loại xe", value: v.kind === "car" ? "Ô tô" : "Xe máy" },
    { label: "Hãng", value: v.brand },
    { label: "Dòng xe", value: v.model },
    { label: "Năm sản xuất", value: String(v.year) },
    { label: "Biển số", value: v.plate },
    { label: "Nhiên liệu", value: v.fuelKind === "electric" ? "Điện" : "Xăng" },
    {
      label: v.fuelKind === "electric" ? "Dung lượng pin" : "Dung tích bình",
      value: v.fuelKind === "electric" ? `${v.capacity} kWh` : `${v.capacity} lít`,
    },
    { label: "Số km đã đi", value: formatKm(v.odometer) },
  ]

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card to-accent/40">
        <div className="flex items-center gap-4 p-5">
          <div className="relative h-20 w-28 shrink-0">
            <Image
              src={v.image || "/placeholder.svg"}
              alt={`Ảnh ${v.model}`}
              fill
              sizes="112px"
              className="object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Icon className="h-4 w-4" aria-hidden />
              {v.kind === "car" ? "Ô tô" : "Xe máy"}
            </div>
            <h2 className="mt-0.5 text-lg font-bold leading-tight">{v.name}</h2>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
              Chính chủ
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-4">
        <h3 className="mb-2 font-semibold">Chủ sở hữu</h3>
        <div className="flex items-center gap-3 rounded-2xl bg-muted/50 px-3.5 py-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
            {v.owner
              .split(" ")
              .map((w) => w[0])
              .slice(-2)
              .join("")}
          </span>
          <div>
            <p className="font-medium leading-tight">{v.owner}</p>
            <p className="text-xs text-muted-foreground">Đăng ký chính chủ</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-border bg-card p-4">
        <h3 className="mb-2 font-semibold">Thông số xe</h3>
        <dl className="divide-y divide-border">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between py-2.5 text-sm">
              <dt className="text-muted-foreground">{r.label}</dt>
              <dd className="font-medium">{r.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
