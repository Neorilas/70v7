import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/admin/Sidebar"

export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user || session.user.role !== "admin") {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-bg">
      <Sidebar />
      <main className="pl-60">
        <div className="p-8">{children}</div>
      </main>
    </div>
  )
}
