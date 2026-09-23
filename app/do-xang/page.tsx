import { AppHeader } from "@/components/app-header"
import { VehicleSwitcher } from "@/components/vehicle-switcher"
import { FuelForm } from "@/components/fuel/fuel-form"
import { FuelLog } from "@/components/fuel/fuel-log"
import { TankQuickSet } from "@/components/fuel/tank-quick-set"

export default function FuelPage() {
  return (
    <>
      <AppHeader title="Nhật ký đổ xăng" subtitle="Ước lượng xăng còn lại & chi phí" />
      <div className="space-y-4 px-4 py-4">
        <VehicleSwitcher />
        <TankQuickSet />
        <FuelForm />
        <FuelLog />
      </div>
    </>
  )
}
