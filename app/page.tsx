import { AppHeader } from "@/components/app-header"
import { VehicleSwitcher } from "@/components/vehicle-switcher"
import { HeroStatus } from "@/components/dashboard/hero-status"
import { Alerts } from "@/components/dashboard/alerts"
import { TipCard } from "@/components/dashboard/tip-card"

export default function HomePage() {
  return (
    <>
      <AppHeader title="XeKhoe" subtitle="Chào bạn, chăm xe hôm nay nhé!" />
      <div className="space-y-4 px-4 py-4">
        <VehicleSwitcher />
        <HeroStatus />
        <Alerts />
        <TipCard />
      </div>
    </>
  )
}
