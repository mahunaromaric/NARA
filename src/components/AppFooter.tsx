export function AppFooter() {
  return (
    <footer className="mt-auto bg-footer">
      <div
        className="mx-auto flex max-w-6xl flex-col gap-1 px-6 pt-8 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-8"
      >
        <p className="font-caveat text-2xl font-bold text-white">
          Nara
        </p>
        <p className="text-sm text-muted">
          Write like you. Ton assistant IA personnel de création de contenu.
        </p>
        <p className="mt-3 font-mono text-xs text-slate">
          © {new Date().getFullYear()} Mahuna — NARA
        </p>
      </div>
    </footer>
  )
}
