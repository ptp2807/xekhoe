import { AppHeader } from "@/components/app-header"
import { VehicleSwitcher } from "@/components/vehicle-switcher"
import { DocumentsList } from "@/components/documents/documents-list"

export default function DocumentsPage() {
  return (
    <>
      <AppHeader title="Giấy tờ & Đăng kiểm" subtitle="Quản lý hồ sơ xe" />
      <div className="space-y-4 px-4 py-4">
        <VehicleSwitcher />
        <DocumentsList />
      </div>
    </>
  )
}
