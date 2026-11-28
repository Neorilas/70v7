import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="font-cinzel text-3xl font-bold text-gold tracking-[0.2em] mb-12">
        70V7
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  )
}
