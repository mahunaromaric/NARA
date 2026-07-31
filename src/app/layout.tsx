import type { Metadata } from "next"
import {
  Sora,
  Plus_Jakarta_Sans,
  Manrope,
  JetBrains_Mono,
  Caveat,
} from "next/font/google"
import "./globals.css"

const sora = Sora({
  variable: "--font-sans",
  subsets: ["latin"],
})

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
})

const manrope = Manrope({
  variable: "--font-sub",
  subsets: ["latin"],
})

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
})

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "NARA — Write like you.",
  description: "Assistant IA personnel de création de contenu",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fr"
      className={`${sora.variable} ${jakarta.variable} ${manrope.variable} ${jetbrains.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink font-sub">
        {children}
      </body>
    </html>
  )
}
