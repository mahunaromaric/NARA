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
  url: "https://mahuna-nara.vercel.app/",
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
          <p className="anim-fade-up font-mono text-xs uppercase tracking-widest text-blue">
            ~ assistant personnel de contenu
          </p>
          <h1 className="anim-fade-up anim-delay-1 font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
            Write like <span className="hero-underline text-blue">you</span>.
          </h1>
          <p className="anim-fade-up anim-delay-2 max-w-md text-lg text-muted">
            NARA apprend ta voix, tes projets et tes expériences pour écrire
            des publications qui te ressemblent vraiment.
          </p>
          <Link
            href="/login"
            className="anim-fade-up anim-delay-3 group inline-flex items-center gap-2 rounded-lg bg-blue px-6 py-3 font-display font-semibold text-white transition-all hover:bg-bluedark active:scale-[0.98]"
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
