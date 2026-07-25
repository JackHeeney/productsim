import { Source_Sans_3, IBM_Plex_Sans } from 'next/font/google'
import type { Metadata } from 'next'
import './globals.css'

const body = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-body',
})

const display = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
})

export const metadata: Metadata = {
  title: 'ProductSim — APM career simulation',
  description:
    'Practise product management decisions with delayed consequences in a browser career simulation.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className={`${body.variable} ${display.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
