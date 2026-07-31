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

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? "https://nara-tau-three.vercel.app"
  ),
  title: "NARA — Assistant IA personnel de création de contenu",
  description:
    "NARA apprend votre voix, vos projets et vos expériences pour rédiger des publications qui vous ressemblent vraiment.",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "NARA — Assistant IA personnel de création de contenu",
    description:
      "NARA apprend votre voix, vos projets et vos expériences pour rédiger des publications qui vous ressemblent vraiment.",
    type: "website",
    url: "/",
    siteName: "NARA",
  },
  twitter: {
    card: "summary_large_image",
    title: "NARA — Assistant IA personnel de création de contenu",
    description:
      "NARA apprend votre voix, vos projets et vos expériences pour rédiger des publications qui vous ressemblent vraiment.",
  },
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
