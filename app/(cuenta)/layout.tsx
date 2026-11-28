import { Header } from "@/components/store/Header"
import { Footer } from "@/components/store/Footer"
import { AccountNav } from "@/components/store/AccountNav"
import type { Metadata } from "next"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function CuentaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-10 flex-1">
        <div className="flex flex-col md:flex-row gap-10">
          <AccountNav />
          <div className="flex-1 min-w-0">{children}</div>
        </div>
      </div>
      <Footer />
    </>
  )
}
