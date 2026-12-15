import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'GTECH | Tecnología y accesorios',
  description: 'Tecnología y accesorios GTECH para potenciar tu día a día.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
