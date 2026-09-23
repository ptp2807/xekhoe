"use client"

import { Fuel, Check } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { cn } from "@/lib/utils"

const LEVELS = [
  { label: "Đầy", value: 100 },
  { label: "3/4", value: 75 },
  { label: "1/2", value: 50 },
  { label: "1/4", value: 25 },
  { label: "Gần cạn", value: 10 },
  { label: "Kim hư", value: -1 },
]

export function TankQuickSet() {
  const { activeVehicle: v, setTankLevel } = useVehicles()

  if (v.fuelKind === "electric") return null

  const current = v.manualFuel?.percent ?? null
  const isBrokenGauge = v.manualFuel === null && current === null

  return (
    <section className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-1 flex items-center gap-2">
        <Fuel className="h-4 w-4 text-primary" aria-hidden />
        <h3 className="font-semibold">Chọn nhanh theo kim đồng hồ</h3>
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        Không nhớ số lít? Cứ nhìn kim xăng trên xe rồi chọn mức gần đúng.
      </p>

      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map((lvl) => {
          const active = lvl.value === -1 ? isBrokenGauge : current === lvl.value
          return (
            <button
              key={lvl.value === -1 ? "broken" : lvl.value}
              type="button"
              onClick={() => lvl.value === -1 ? setTankLevel(v.id, 0) : setTankLevel(v.id, lvl.value)}
              aria-pressed={active}
              className={cn(
                "relative flex flex-col items-center gap-2 rounded-2xl border py-3 transition-colors",
                active
                  ? "border-primary bg-primary/10"
                  : "border-border bg-background/60 hover:border-primary/50 hover:bg-accent/40",
              )}
            >
              {lvl.value === -1 ? (
                <span className="flex h-10 w-8 items-center justify-center text-2xl">❌</span>
              ) : (
                <TankGlyph fill={lvl.value} active={active} />
              )}
              <span className={cn("text-xs font-semibold", active ? "text-primary" : "text-foreground")}>
                {lvl.label}
              </span>
              {active && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-3 w-3" aria-hidden />
                </span>
              )}
            </button>
          )
        })}
      </div>

      {isBrokenGauge ? (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Kim xăng bị hư - đang dùng ước tính từ lịch sử đổ xăng. Ghi đầy đủ các lần đổ để có kết quả chính xác hơn.
        </p>
      ) : current !== null && (
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Đang dùng mức chọn tay: <span className="font-semibold text-foreground">{current}%</span>. Chọn lại bất kỳ lúc
          nào, hoặc ghi một lần đổ đầy để quay về ước tính tự động.
        </p>
      )}
    </section>
  )
}

function TankGlyph({ fill, active }: { fill: number; active: boolean }) {
  return (
    <span
      className={cn(
        "relative flex h-10 w-8 items-end overflow-hidden rounded-md border-2",
        active ? "border-primary" : "border-muted-foreground/40",
      )}
      aria-hidden
    >
      <span
        className={cn("w-full rounded-b-sm transition-all", active ? "bg-primary" : "bg-muted-foreground/50")}
        style={{ height: `${fill}%` }}
      />
    </span>
  )
}
