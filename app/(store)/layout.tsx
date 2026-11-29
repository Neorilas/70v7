import { Header } from "@/components/store/Header"
import { Footer } from "@/components/store/Footer"
import { CartDrawer } from "@/components/store/CartDrawer"
import { ToastContainer } from "@/components/ui/Toast"
import { CookieBanner } from "@/components/store/CookieBanner"
import { EmailCapture } from "@/components/store/EmailCapture"

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartDrawer />
      <ToastContainer />
      <main className="flex-1">{children}</main>
      <Footer />
      <CookieBanner />
      <EmailCapture />
    </>
  )
}
