"use client"

import { Bike, Car } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { cn } from "@/lib/utils"

export function VehicleSwitcher() {
  const { vehicles, activeId, setActiveId } = useVehicles()

  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Chọn xe">
      {vehicles.map((v) => {
        const active = v.id === activeId
        const Icon = v.kind === "car" ? Car : Bike
        return (
          <button
            key={v.id}
            role="tab"
            aria-selected={active}
            onClick={() => setActiveId(v.id)}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {v.name}
          </button>
        )
      })}
    </div>
  )
}
