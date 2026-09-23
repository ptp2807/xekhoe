import { AppHeader } from "@/components/app-header"
import { VehicleSwitcher } from "@/components/vehicle-switcher"
import { VehicleProfile } from "@/components/profile/vehicle-profile"

export default function ProfilePage() {
  return (
    <>
      <AppHeader title="Thông tin xe" subtitle="Hồ sơ & chính chủ" />
      <div className="space-y-4 px-4 py-4">
        <VehicleSwitcher />
        <VehicleProfile />
      </div>
    </>
  )
}
