import { Bell } from "lucide-react"

export function AppHeader({
  title,
  subtitle,
}: {
  title: string
  subtitle?: string
}) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-background/85 px-5 py-3.5 backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground"
        >
          XK
        </span>
        <div>
          <p className="text-sm font-bold leading-tight">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <button
        type="button"
        aria-label="Thông báo"
        className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-foreground"
      >
        <Bell className="h-4.5 w-4.5" aria-hidden />
        <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
      </button>
    </header>
  )
}
