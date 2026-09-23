import { AppHeader } from "@/components/app-header"
import { VehicleSwitcher } from "@/components/vehicle-switcher"
import { PartsList } from "@/components/parts/parts-list"

export default function PartsPage() {
  return (
    <>
      <AppHeader title="Linh kiện & Bảo dưỡng" subtitle="Theo dõi hao mòn theo km" />
      <div className="space-y-4 px-4 py-4">
        <VehicleSwitcher />
        <PartsList />
      </div>
    </>
  )
}
