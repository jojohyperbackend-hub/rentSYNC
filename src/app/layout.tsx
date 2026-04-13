import type { Metadata } from 'next'
import Providers from '@/app/providers'
import '@/app/globals.css'

export const metadata: Metadata = {
  title: 'RentSync',
  description: 'Kost Payment & Issue Tracker',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}