"use client"

import { Lightbulb } from "lucide-react"
import { useVehicles } from "@/components/vehicle-context"

const tips: Record<string, string[]> = {
  gasoline: [
    "Đổ xăng khi kim còn khoảng 1/4 bình để bơm xăng không bị hút cặn.",
    "Thay nhớt đúng định kỳ giúp máy êm và tiết kiệm xăng hơn.",
    "Kiểm tra áp suất lốp mỗi tháng để đi an toàn và đỡ tốn xăng.",
  ],
  electric: [
    "Sạc pin trong khoảng 20%–80% giúp pin bền hơn về lâu dài.",
    "Tránh để pin cạn kiệt 0% thường xuyên.",
    "Sạc chậm qua đêm tốt cho tuổi thọ pin hơn sạc nhanh liên tục.",
  ],
}

export function TipCard() {
  const { activeVehicle: v } = useVehicles()
  const list = tips[v.fuelKind]
  const tip = list[new Date().getDate() % list.length]

  return (
    <section className="flex items-start gap-3 rounded-3xl border border-primary/20 bg-primary/5 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
        <Lightbulb className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <p className="text-sm font-semibold text-primary">Mẹo chăm xe</p>
        <p className="mt-0.5 text-sm text-foreground/80">{tip}</p>
      </div>
    </section>
  )
}
