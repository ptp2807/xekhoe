import {
  FALLBACK_PRICES,
  buildFuelPricesResponse,
  parseRegionalFuelHtml,
} from "@/lib/fuel-prices"

export const revalidate = 3600

/** Prefer a page that lists Vùng 1 + Vùng 2 side by side */
const SOURCES = [
  {
    url: "https://giaxanghomnay.com/gia-xang-hom-nay",
    label: "giaxanghomnay.com (Petrolimex)",
  },
  {
    url: "https://checkgia.com/xang",
    label: "checkgia.com (Petrolimex)",
  },
] as const

export async function GET() {
  for (const source of SOURCES) {
    try {
      const res = await fetch(source.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; XeKhoe/1.0; +https://localhost; fuel-price reader)",
          Accept: "text/html,application/xhtml+xml",
        },
        next: { revalidate: 3600 },
      })

      if (!res.ok) continue

      const html = await res.text()
      const parsed = parseRegionalFuelHtml(html)
      const foundCount = Object.keys(parsed).length
      if (foundCount === 0) continue

      const body = buildFuelPricesResponse(parsed, {
        source: "web",
        sourceLabel: source.label,
      })

      return Response.json(body, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      })
    } catch {
      // try next source
    }
  }

  const body = buildFuelPricesResponse(FALLBACK_PRICES, {
    source: "fallback",
    sourceLabel: "Giá dự phòng Petrolimex (kỳ gần nhất)",
  })

  return Response.json(body, {
    status: 200,
    headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" },
  })
}
