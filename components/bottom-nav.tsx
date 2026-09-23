"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Gauge, Fuel, FileText, Wrench, User } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { href: "/", label: "Tình trạng", icon: Gauge },
  { href: "/do-xang", label: "Đổ xăng", icon: Fuel },
  { href: "/giay-to", label: "Giấy tờ", icon: FileText },
  { href: "/linh-kien", label: "Linh kiện", icon: Wrench },
  { href: "/thong-tin", label: "Thông tin", icon: User },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Điều hướng chính"
      className="sticky bottom-0 z-30 border-t border-border bg-card/90 backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-accent",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
