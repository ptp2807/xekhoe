"use client"

import { createContext, useContext, useMemo, useState, useCallback, type ReactNode } from "react"
import { VEHICLES, type Vehicle, type FuelEntry } from "@/lib/vehicles"

export type NewFuelEntry = Omit<FuelEntry, "id">

interface VehicleContextValue {
  vehicles: Vehicle[]
  activeId: string
  activeVehicle: Vehicle
  setActiveId: (id: string) => void
  addFuelEntry: (vehicleId: string, entry: NewFuelEntry) => void
  setTankLevel: (vehicleId: string, percent: number) => void
}

const VehicleContext = createContext<VehicleContextValue | null>(null)

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(VEHICLES)
  const [activeId, setActiveId] = useState<string>(VEHICLES[0].id)

  const addFuelEntry = useCallback((vehicleId: string, entry: NewFuelEntry) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v
        const newEntry: FuelEntry = { ...entry, id: `f-${Date.now()}` }
        // keep odometer in sync so estimates reflect the latest fill
        const odometer = Math.max(v.odometer, entry.odometer)
        // clear manual fuel setting when adding a new entry so the log estimate takes over
        return { ...v, odometer, fuelLog: [...v.fuelLog, newEntry], manualFuel: null }
      }),
    )
  }, [])

  const setTankLevel = useCallback((vehicleId: string, percent: number) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? { ...v, manualFuel: percent === -1 ? null : { percent, odometer: v.odometer, date: new Date().toISOString() } }
          : v,
      ),
    )
  }, [])

  const value = useMemo<VehicleContextValue>(() => {
    const activeVehicle = vehicles.find((v) => v.id === activeId) ?? vehicles[0]
    return { vehicles, activeId, activeVehicle, setActiveId, addFuelEntry, setTankLevel }
  }, [vehicles, activeId, addFuelEntry, setTankLevel])

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>
}

export function useVehicles() {
  const ctx = useContext(VehicleContext)
  if (!ctx) throw new Error("useVehicles must be used within VehicleProvider")
  return ctx
}
