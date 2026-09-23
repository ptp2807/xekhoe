import type { VehicleKind } from "@/lib/vehicles"

/** Common retail fuel grades in Vietnam (after E10 rollout from 1/6/2026) */
export type FuelGradeId =
  | "e5-ron92"
  | "ron95-iii"
  | "ron95-v"
  | "do-005s"
  | "do-001s"

export type FuelRegion = 1 | 2

export interface FuelGradeInfo {
  id: FuelGradeId
  /** Short label for UI */
  label: string
  /** Longer product name as sold */
  productName: string
  /** Patterns used to find the grade in scraped HTML */
  matchPatterns: RegExp[]
}

export const FUEL_GRADES: FuelGradeInfo[] = [
  {
    id: "e5-ron92",
    label: "E5 RON 92",
    productName: "Xăng E5 RON 92-II",
    matchPatterns: [/e5[-\s]?ron\s?92/i, /xăng\s+e5\s+ron\s*92/i],
  },
  {
    id: "ron95-iii",
    label: "E10 RON 95-III",
    productName: "Xăng E10 RON 95-III",
    matchPatterns: [/ron95[-\s]?iii/i, /ron\s*95[-\s]?iii/i, /e10\s+ron\s*95[-\s]?iii/i],
  },
  {
    id: "ron95-v",
    label: "E10 RON 95-V",
    productName: "Xăng E10 RON 95-V",
    matchPatterns: [/ron95[-\s]?v(?!i)/i, /ron\s*95[-\s]?v(?!i)/i, /e10\s+ron\s*95[-\s]?v(?!i)/i],
  },
  {
    id: "do-005s",
    label: "DO 0,05S",
    productName: "DO 0,05S-II",
    matchPatterns: [/do[-\s]?0[,.]?05s/i, /do\s+0[,.]05s/i],
  },
  {
    id: "do-001s",
    label: "DO 0,001S",
    productName: "DO 0,001S-V",
    matchPatterns: [/do[-\s]?0[,.]?001s/i, /do\s+0[,.]001s/i],
  },
]

export interface RegionalPrice {
  region1: number
  region2: number
}

/** Fallback Petrolimex retail prices (VND/L) if the web fetch fails */
export const FALLBACK_PRICES: Record<FuelGradeId, RegionalPrice> = {
  "e5-ron92": { region1: 25130, region2: 25630 },
  "ron95-iii": { region1: 25630, region2: 26140 },
  "ron95-v": { region1: 26830, region2: 27360 },
  "do-005s": { region1: 29940, region2: 30530 },
  "do-001s": { region1: 31740, region2: 32370 },
}

/** Most stations sell E10 RON 95; E5 still legal until 31/12/2030 but scarcer */
export function defaultGradeForVehicle(kind: VehicleKind): FuelGradeId {
  return kind === "car" ? "ron95-iii" : "ron95-iii"
}

export function getGradeInfo(id: FuelGradeId): FuelGradeInfo {
  return FUEL_GRADES.find((g) => g.id === id) ?? FUEL_GRADES[1]
}

export function priceForRegion(price: RegionalPrice, region: FuelRegion): number {
  return region === 2 ? price.region2 : price.region1
}

export interface FuelPriceQuote {
  id: FuelGradeId
  label: string
  productName: string
  region1: number
  region2: number
}

export interface FuelPricesResponse {
  prices: FuelPriceQuote[]
  /** ISO timestamp when prices were resolved */
  updatedAt: string
  /** Where the numbers came from */
  source: "web" | "fallback"
  sourceLabel: string
}

function parseVndToken(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "")
  if (digits.length < 4 || digits.length > 6) return null
  const price = Number(digits)
  if (price < 10000 || price > 80000) return null
  return price
}

/**
 * Parse Vietnamese retail fuel prices from HTML that contains a
 * product | region1 | region2 style table (e.g. Petrolimex listings).
 */
export function parseRegionalFuelHtml(html: string): Partial<Record<FuelGradeId, RegionalPrice>> {
  const found: Partial<Record<FuelGradeId, RegionalPrice>> = {}

  for (const grade of FUEL_GRADES) {
    for (const pattern of grade.matchPatterns) {
      const match = pattern.exec(html)
      if (!match || match.index == null) continue

      const window = html.slice(match.index, match.index + 1200)
      const priceMatches = [...window.matchAll(/(\d{2}[.,]\d{3})/g)]
        .map((m) => parseVndToken(m[1]))
        .filter((n): n is number => n != null)

      if (priceMatches.length >= 2) {
        found[grade.id] = { region1: priceMatches[0], region2: priceMatches[1] }
        break
      }
      if (priceMatches.length === 1) {
        const region1 = priceMatches[0]
        found[grade.id] = {
          region1,
          region2: Math.round(region1 * 1.02),
        }
        break
      }
    }
  }

  return found
}

/** @deprecated alias kept for route clarity */
export const parseCheckgiaHtml = parseRegionalFuelHtml

export function buildFuelPricesResponse(
  parsed: Partial<Record<FuelGradeId, RegionalPrice>>,
  opts: { source: "web" | "fallback"; sourceLabel: string; updatedAt?: string },
): FuelPricesResponse {
  const prices: FuelPriceQuote[] = FUEL_GRADES.map((g) => {
    const p = parsed[g.id] ?? FALLBACK_PRICES[g.id]
    return {
      id: g.id,
      label: g.label,
      productName: g.productName,
      region1: p.region1,
      region2: p.region2,
    }
  })

  return {
    prices,
    updatedAt: opts.updatedAt ?? new Date().toISOString(),
    source: opts.source,
    sourceLabel: opts.sourceLabel,
  }
}
