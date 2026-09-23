import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Be_Vietnam_Pro } from 'next/font/google'
import { VehicleProvider } from '@/components/vehicle-context'
import { BottomNav } from '@/components/bottom-nav'
import './globals.css'

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
})

export const metadata: Metadata = {
  title: 'XeKhoe · Theo dõi tình trạng xe',
  description:
    'Ứng dụng theo dõi sức khoẻ xe máy & ô tô: xăng/điện, giấy tờ, đăng kiểm, linh kiện và bảo dưỡng.',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5faf9' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1a1f' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className={beVietnam.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <VehicleProvider>
          <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background">
            <main className="flex-1">{children}</main>
            <BottomNav />
          </div>
        </VehicleProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
