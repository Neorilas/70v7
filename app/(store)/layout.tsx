import { Header } from "@/components/store/Header"
import { Footer } from "@/components/store/Footer"
import { CartDrawer } from "@/components/store/CartDrawer"

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  )
}
