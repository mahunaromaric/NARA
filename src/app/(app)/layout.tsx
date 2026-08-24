import { AppSidebar } from "@/components/AppSidebar"
import { MobileNav } from "@/components/MobileNav"
import { AppFooter } from "@/components/AppFooter"
import { requireAuth } from "@/lib/auth"

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireAuth()
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <div className="flex min-h-screen flex-col lg:pl-56">
        <main className="flex flex-1 flex-col">{children}</main>
        <AppFooter />
        <div aria-hidden className="h-20 lg:hidden" />
      </div>
      <MobileNav />
    </div>
  )
}
