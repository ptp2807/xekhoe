"use client"

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import { Fuel, Check, RefreshCw } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  FUEL_GRADES,
  FALLBACK_PRICES,
  defaultGradeForVehicle,
  priceForRegion,
  type FuelGradeId,
  type FuelRegion,
  type FuelPricesResponse,
  type RegionalPrice,
} from "@/lib/fuel-prices"
import { formatVnd } from "@/lib/vehicles"

function today() {
  return new Date().toISOString().slice(0, 10)
}

function ChoiceChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:bg-accent/60",
      )}
    >
      {children}
    </button>
  )
}

export function FuelForm() {
  const { activeVehicle: v, addFuelEntry } = useVehicles()

  const [date, setDate] = useState(today())
  const [odometer, setOdometer] = useState("")
  const [amount, setAmount] = useState("")
  const [gradeId, setGradeId] = useState<FuelGradeId>(() => defaultGradeForVehicle(v.kind))
  const [region, setRegion] = useState<FuelRegion>(1)
  const [priceMap, setPriceMap] = useState<Record<FuelGradeId, RegionalPrice>>({
    ...FALLBACK_PRICES,
  })
  const [priceMeta, setPriceMeta] = useState<{
    source: FuelPricesResponse["source"]
    sourceLabel: string
    updatedAt: string | null
  }>({ source: "fallback", sourceLabel: "Đang tải giá…", updatedAt: null })
  const [loadingPrice, setLoadingPrice] = useState(true)
  const [isFull, setIsFull] = useState(true)
  const [brokenOdometer, setBrokenOdometer] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setGradeId(defaultGradeForVehicle(v.kind))
  }, [v.id, v.kind])

  useEffect(() => {
    let cancelled = false

    async function loadPrices() {
      setLoadingPrice(true)
      try {
        const res = await fetch("/api/fuel-prices", { cache: "no-store" })
        if (!res.ok) throw new Error("bad status")
        const data = (await res.json()) as FuelPricesResponse
        if (cancelled) return

        const next: Record<FuelGradeId, RegionalPrice> = { ...FALLBACK_PRICES }
        for (const p of data.prices) {
          next[p.id] = { region1: p.region1, region2: p.region2 }
        }
        setPriceMap(next)
        setPriceMeta({
          source: data.source,
          sourceLabel: data.sourceLabel,
          updatedAt: data.updatedAt,
        })
      } catch {
        if (cancelled) return
        setPriceMap({ ...FALLBACK_PRICES })
        setPriceMeta({
          source: "fallback",
          sourceLabel: "Giá dự phòng (không tải được web)",
          updatedAt: new Date().toISOString(),
        })
      } finally {
        if (!cancelled) setLoadingPrice(false)
      }
    }

    loadPrices()
    return () => {
      cancelled = true
    }
  }, [])

  const pricePerLiter = priceForRegion(priceMap[gradeId], region)
  const amountNum = Number(amount)
  const liters = useMemo(() => {
    if (!amountNum || amountNum <= 0 || !pricePerLiter) return null
    return amountNum / pricePerLiter
  }, [amountNum, pricePerLiter])

  if (v.fuelKind === "electric") return null

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const odo = Number(odometer)
    const prc = pricePerLiter

    if (!brokenOdometer && (!odo || odo <= 0)) return setError("Vui lòng nhập số km trên đồng hồ (ODO).")
    if (!brokenOdometer && odo < v.odometer)
      return setError(`Số km phải ≥ ${v.odometer.toLocaleString("vi-VN")} km (ODO hiện tại).`)
    if (!amountNum || amountNum <= 0) return setError("Vui lòng nhập số tiền đã đổ xăng.")
    if (!prc || prc <= 0) return setError("Chưa có giá xăng. Thử tải lại trang.")

    const lit = amountNum / prc
    if (lit > v.capacity + 0.5) {
      return setError(
        `Số lít ước tính (${lit.toFixed(2)} L) vượt dung tích bình (${v.capacity} L). Kiểm tra lại số tiền hoặc loại xăng.`,
      )
    }

    addFuelEntry(v.id, {
      date,
      odometer: brokenOdometer ? v.odometer : odo,
      liters: Math.round(lit * 100) / 100,
      pricePerLiter: prc,
      isFull,
    })

    setOdometer("")
    setAmount("")
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const updatedLabel = priceMeta.updatedAt
    ? new Date(priceMeta.updatedAt).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
          <Fuel className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="text-base font-bold leading-tight">Ghi lần đổ xăng</h2>
          <p className="text-xs text-muted-foreground">
            Nhập tiền đã đổ — giá/lít lấy tự động theo vùng
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="date">Ngày đổ</Label>
          <Input
            id="date"
            type="date"
            value={date}
            max={today()}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="odometer">Số km (ODO)</Label>
          <Input
            id="odometer"
            type="number"
            inputMode="numeric"
            placeholder={String(v.odometer)}
            value={odometer}
            onChange={(e) => setOdometer(e.target.value)}
            disabled={brokenOdometer}
          />
        </div>

        <div className="col-span-2 space-y-2">
          <Label>Vùng giá</Label>
          <div className="grid grid-cols-2 gap-2">
            <ChoiceChip active={region === 1} onClick={() => setRegion(1)}>
              Vùng 1
            </ChoiceChip>
            <ChoiceChip active={region === 2} onClick={() => setRegion(2)}>
              Vùng 2
            </ChoiceChip>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Vùng 1: gần kho đầu mối · Vùng 2: xa kho (giá cao hơn ~2%)
          </p>
        </div>

        <div className="col-span-2 space-y-2">
          <Label>Loại nhiên liệu</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FUEL_GRADES.map((g) => (
              <ChoiceChip
                key={g.id}
                active={gradeId === g.id}
                onClick={() => setGradeId(g.id)}
              >
                <span className="block leading-tight">{g.label}</span>
                <span
                  className={cn(
                    "mt-0.5 block text-[11px] font-normal tabular-nums",
                    gradeId === g.id ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  {formatVnd(priceForRegion(priceMap[g.id], region))}/L
                </span>
              </ChoiceChip>
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground">
            Từ 1/6/2026 phổ biến là E10 RON 95. E5 RON 92 vẫn được bán đến hết 2030 (ít cây hơn).
          </p>
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="amount">Số tiền đã đổ (₫)</Label>
          <Input
            id="amount"
            type="number"
            inputMode="numeric"
            step="1000"
            placeholder="Vd: 100000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="col-span-2 rounded-2xl border border-border bg-background/60 px-4 py-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">
                Giá mỗi lít · Vùng {region}
              </p>
              <p className="mt-0.5 text-lg font-bold tabular-nums">
                {loadingPrice ? "…" : formatVnd(pricePerLiter)}
                <span className="ml-1 text-xs font-normal text-muted-foreground">/L</span>
              </p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                {loadingPrice ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin" aria-hidden />
                    Đang lấy giá từ web…
                  </>
                ) : (
                  <>
                    {priceMeta.sourceLabel}
                    {updatedLabel ? ` · ${updatedLabel}` : null}
                  </>
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Ước tính số lít</p>
              <p className="mt-0.5 text-lg font-bold tabular-nums">
                {liters !== null ? `${liters.toFixed(2)} L` : "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setIsFull((s) => !s)}
        aria-pressed={isFull}
        className="mt-4 flex w-full items-center justify-between rounded-2xl border border-border bg-background/60 px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm font-medium">Đổ đầy bình</span>
          <span className="block text-xs text-muted-foreground">
            Cần thiết để tính mức tiêu hao chính xác
          </span>
        </span>
        <span
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-md border transition-colors",
            isFull ? "border-primary bg-primary text-primary-foreground" : "border-border",
          )}
        >
          {isFull && <Check className="h-4 w-4" aria-hidden />}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setBrokenOdometer((s) => !s)}
        aria-pressed={brokenOdometer}
        className="mt-2 flex w-full items-center justify-between rounded-2xl border border-border bg-background/60 px-4 py-3 text-left"
      >
        <span>
          <span className="block text-sm font-medium">Kim quãng đường bị hư</span>
          <span className="block text-xs text-muted-foreground">
            Không hiển thị số km chính xác
          </span>
        </span>
        <span
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-md border transition-colors",
            brokenOdometer ? "border-primary bg-primary text-primary-foreground" : "border-border",
          )}
        >
          {brokenOdometer && <Check className="h-4 w-4" aria-hidden />}
        </span>
      </button>

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" className="mt-4 h-11 w-full rounded-2xl text-sm font-semibold">
        {saved ? "Đã lưu lần đổ xăng!" : "Lưu"}
      </Button>
    </form>
  )
}
