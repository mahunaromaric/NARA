import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { AppFooter } from "@/components/AppFooter"

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NARA",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "NARA apprend votre voix, vos projets et vos expériences pour rédiger des publications qui vous ressemblent vraiment.",
  inLanguage: "fr",
  url: "https://nara-tau-three.vercel.app/",
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="border-b border-border bg-cream">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link
            href="/"
            className="inline-flex items-center py-2 -my-2 font-caveat text-3xl font-bold text-ink hover:text-blue transition-colors"
          >
            Nara
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center py-3.5 -my-3.5 text-sm font-medium text-ink2 hover:text-blue transition-colors"
          >
            Se connecter
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 items-center justify-center bg-cream px-6 py-24">
        <div className="flex max-w-2xl flex-col items-center gap-6 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-blue">
            ~ assistant personnel de contenu
          </p>
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
            Write like <span className="text-blue">you</span>.
          </h1>
          <p className="max-w-md text-lg text-muted">
            NARA apprend ta voix, tes projets et tes expériences pour écrire
            des publications qui te ressemblent vraiment.
          </p>
          <Link
            href="/login"
            className="group inline-flex items-center gap-2 rounded-lg bg-blue px-6 py-3 font-display font-semibold text-white transition-colors hover:bg-bluedark"
          >
            Accéder à NARA
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </main>

      <AppFooter />
    </div>
  )
}
