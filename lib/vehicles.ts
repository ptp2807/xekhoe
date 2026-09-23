export type VehicleKind = "motorbike" | "car"
export type FuelKind = "gasoline" | "electric"

export type DocStatus = "valid" | "soon" | "expired"

export interface VehicleDocument {
  id: string
  label: string
  /** ISO date string of expiry, or null if it never expires */
  expiry: string | null
  note?: string
}

export interface VehiclePart {
  id: string
  label: string
  /** odometer (km) at last service */
  lastServiceKm: number
  /** recommended service interval in km */
  intervalKm: number
}

export interface FuelEntry {
  id: string
  /** ISO date of the fill-up */
  date: string
  /** odometer (km) at the time of filling */
  odometer: number
  /** liters added */
  liters: number
  /** price per liter in VND */
  pricePerLiter: number
  /** whether the tank was filled to full (needed for consumption calc) */
  isFull: boolean
}

export interface Vehicle {
  id: string
  name: string
  kind: VehicleKind
  fuelKind: FuelKind
  brand: string
  model: string
  year: number
  plate: string
  owner: string
  image: string
  /** total distance travelled (km) */
  odometer: number
  /** main tank/charge level 0-100 */
  fuel: number
  /** 12V / auxiliary battery health 0-100 */
  battery: number
  /** tank capacity in liters, or battery capacity in kWh for electric */
  capacity: number
  /** average range remaining in km */
  rangeKm: number
  documents: VehicleDocument[]
  parts: VehiclePart[]
  /** fill-up history (gasoline vehicles) */
  fuelLog: FuelEntry[]
  /** a quick manual gauge reading (e.g. needle at 1/2), overrides the log estimate */
  manualFuel?: { percent: number; odometer: number; date: string } | null
}

export const VEHICLES: Vehicle[] = [
  {
    id: "honda-vision",
    name: "Vision của mình",
    kind: "motorbike",
    fuelKind: "gasoline",
    brand: "Honda",
    model: "Vision 2022",
    year: 2022,
    plate: "59-P1 234.56",
    owner: "Nguyễn Văn An",
    image: "/vehicles/scooter.png",
    odometer: 18420,
    fuel: 42,
    battery: 78,
    capacity: 5.2,
    rangeKm: 96,
    documents: [
      { id: "d1", label: "Đăng ký xe (Cà vẹt)", expiry: null, note: "Chính chủ" },
      { id: "d2", label: "Bảo hiểm TNDS bắt buộc", expiry: "2026-03-12" },
      { id: "d3", label: "Bảo hiểm thân vỏ", expiry: "2026-10-02" },
      { id: "d4", label: "Đăng kiểm", expiry: "2026-01-05" },
    ],
    parts: [
      { id: "p1", label: "Thay nhớt máy", lastServiceKm: 17000, intervalKm: 2000 },
      { id: "p2", label: "Lốp trước", lastServiceKm: 10000, intervalKm: 25000 },
      { id: "p3", label: "Lốp sau", lastServiceKm: 10000, intervalKm: 20000 },
      { id: "p4", label: "Bố thắng (má phanh)", lastServiceKm: 15500, intervalKm: 12000 },
      { id: "p5", label: "Dây curoa", lastServiceKm: 8000, intervalKm: 20000 },
    ],
    fuelLog: [
      { id: "f1", date: "2026-08-15", odometer: 17950, liters: 5.1, pricePerLiter: 22500, isFull: true },
      { id: "f2", date: "2026-08-30", odometer: 18180, liters: 4.6, pricePerLiter: 23000, isFull: true },
      { id: "f3", date: "2026-09-12", odometer: 18320, liters: 4.8, pricePerLiter: 23200, isFull: true },
    ],
  },
  {
    id: "vf-e34",
    name: "Xe điện gia đình",
    kind: "car",
    fuelKind: "electric",
    brand: "VinFast",
    model: "VF e34",
    year: 2023,
    plate: "51K-678.90",
    owner: "Nguyễn Văn An",
    image: "/vehicles/car.png",
    odometer: 24310,
    fuel: 65,
    battery: 91,
    capacity: 42,
    rangeKm: 187,
    documents: [
      { id: "d1", label: "Đăng ký xe (Cà vẹt)", expiry: null, note: "Chính chủ" },
      { id: "d2", label: "Bảo hiểm TNDS bắt buộc", expiry: "2025-12-20" },
      { id: "d3", label: "Bảo hiểm vật chất", expiry: "2026-06-15" },
      { id: "d4", label: "Đăng kiểm", expiry: "2026-08-30" },
      { id: "d5", label: "Phí đường bộ", expiry: "2025-11-01" },
    ],
    parts: [
      { id: "p1", label: "Kiểm tra pin cao áp", lastServiceKm: 20000, intervalKm: 15000 },
      { id: "p2", label: "Dầu phanh", lastServiceKm: 12000, intervalKm: 40000 },
      { id: "p3", label: "Lốp (đảo lốp)", lastServiceKm: 18000, intervalKm: 10000 },
      { id: "p4", label: "Nước làm mát pin", lastServiceKm: 5000, intervalKm: 60000 },
      { id: "p5", label: "Cần gạt mưa", lastServiceKm: 22000, intervalKm: 15000 },
    ],
    fuelLog: [],
  },
]

const DAY = 1000 * 60 * 60 * 24

export function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  const target = new Date(iso).getTime()
  const now = Date.now()
  return Math.ceil((target - now) / DAY)
}

export function docStatus(iso: string | null): DocStatus {
  const d = daysUntil(iso)
  if (d === null) return "valid"
  if (d < 0) return "expired"
  if (d <= 30) return "soon"
  return "valid"
}

export function partProgress(part: VehiclePart, odometer: number) {
  const used = odometer - part.lastServiceKm
  const remaining = part.intervalKm - used
  const ratio = Math.min(Math.max(used / part.intervalKm, 0), 1)
  let status: DocStatus = "valid"
  if (remaining <= 0) status = "expired"
  else if (remaining <= part.intervalKm * 0.15) status = "soon"
  return { used, remaining, ratio, status }
}

export function formatKm(km: number) {
  return km.toLocaleString("vi-VN") + " km"
}

export function formatDate(iso: string | null) {
  if (!iso) return "Không thời hạn"
  return new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

export function formatVnd(amount: number) {
  return Math.round(amount).toLocaleString("vi-VN") + " ₫"
}

export interface FuelStats {
  /** average consumption in liters per 100km, or null if not enough data */
  avgPer100: number | null
  /** estimated liters still in the tank, or null */
  remainingLiters: number | null
  /** estimated tank level 0-100, or null */
  percent: number | null
  /** estimated range remaining in km, or null */
  rangeKm: number | null
  /** total liters ever logged */
  totalLiters: number
  /** total money spent across the log */
  totalCost: number
  /** entries sorted by odometer ascending */
  entries: FuelEntry[]
}

/**
 * Estimate remaining fuel for a gasoline vehicle from its fill-up log.
 * Uses the standard "full-to-full" method: average consumption is the fuel
 * added between the first and last full tanks divided by the distance driven.
 */
export function computeFuelStats(v: Vehicle, log: FuelEntry[]): FuelStats {
  const entries = [...log].sort((a, b) => a.odometer - b.odometer)
  const totalLiters = entries.reduce((s, e) => s + e.liters, 0)
  const totalCost = entries.reduce((s, e) => s + e.liters * e.pricePerLiter, 0)

  const empty: FuelStats = {
    avgPer100: null,
    remainingLiters: null,
    percent: null,
    rangeKm: null,
    totalLiters,
    totalCost,
    entries,
  }
  if (entries.length === 0) return empty

  const fulls = entries.filter((e) => e.isFull)
  let avgPer100: number | null = null
  if (fulls.length >= 2) {
    const first = fulls[0]
    const last = fulls[fulls.length - 1]
    const dist = last.odometer - first.odometer
    // fuel used = everything added at the full stops after the first one
    const litersUsed = fulls.slice(1).reduce((s, e) => s + e.liters, 0)
    if (dist > 0 && litersUsed > 0) avgPer100 = (litersUsed / dist) * 100
  }

  if (!avgPer100 || avgPer100 <= 0) {
    return { ...empty, avgPer100 }
  }

  const lastFull = fulls.length ? fulls[fulls.length - 1] : entries[entries.length - 1]
  const distSince = Math.max(v.odometer - lastFull.odometer, 0)
  const used = (distSince / 100) * avgPer100

  // Calculate fuel added after the last full tank
  const entriesAfterLastFull = entries.filter(e => e.odometer > lastFull.odometer)
  const fuelAddedAfterLastFull = entriesAfterLastFull.reduce((sum, e) => sum + e.liters, 0)

  // Remaining fuel = capacity - used + fuel added after last full
  const remainingLiters = Math.max(0, Math.min(v.capacity, v.capacity - used + fuelAddedAfterLastFull))
  const percent = Math.round((remainingLiters / v.capacity) * 100)
  const rangeKm = Math.round((remainingLiters / avgPer100) * 100)

  return { avgPer100, remainingLiters, percent, rangeKm, totalLiters, totalCost, entries }
}

export interface FuelLevel {
  /** tank level 0-100, or null if unknown */
  percent: number | null
  /** liters remaining, or null */
  remainingLiters: number | null
  /** range remaining in km, or null */
  rangeKm: number | null
  /** where the number came from */
  source: "manual" | "estimate" | "none"
}

/**
 * Decide the tank level to show. A quick manual gauge reading (needle at 1/2,
 * 1/4, ...) wins when it is at least as recent as the last fill-up; otherwise
 * we fall back to the full-to-full estimate from the fill-up log.
 */
export function resolveFuelLevel(v: Vehicle, stats: FuelStats): FuelLevel {
  const lastLogOdo = stats.entries.length ? stats.entries[stats.entries.length - 1].odometer : -Infinity

  if (v.manualFuel && v.manualFuel.odometer >= lastLogOdo) {
    const startLiters = (v.capacity * v.manualFuel.percent) / 100
    const used = stats.avgPer100 ? (Math.max(v.odometer - v.manualFuel.odometer, 0) / 100) * stats.avgPer100 : 0
    const remainingLiters = Math.max(0, Math.min(v.capacity, startLiters - used))
    const percent = Math.round((remainingLiters / v.capacity) * 100)
    const rangeKm = stats.avgPer100 ? Math.round((remainingLiters / stats.avgPer100) * 100) : null
    return { percent, remainingLiters, rangeKm, source: "manual" }
  }

  if (stats.percent !== null) {
    return { percent: stats.percent, remainingLiters: stats.remainingLiters, rangeKm: stats.rangeKm, source: "estimate" }
  }

  return { percent: null, remainingLiters: null, rangeKm: null, source: "none" }
}
