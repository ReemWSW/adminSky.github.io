import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Skylane Operations — ระบบบริหารสนามลู่ปั่นจักรยาน',
  description: 'ระบบบริหารจัดการสนาม HHBL Skylane',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  )
}
