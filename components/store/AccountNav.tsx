"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/cuenta", label: "Mis pedidos" },
  { href: "/cuenta/perfil", label: "Mi perfil" },
]

export function AccountNav() {
  const pathname = usePathname()

  return (
    <nav className="md:w-56 shrink-0">
      <h2 className="font-cinzel text-lg text-gold mb-4 tracking-wider">Mi cuenta</h2>
      <ul className="space-y-1">
        {LINKS.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className={cn(
                "block px-4 py-2.5 text-sm font-crimson transition-colors border-l-2",
                pathname === link.href
                  ? "border-gold text-gold bg-gold/5"
                  : "border-transparent text-cream/70 hover:text-cream hover:border-border"
              )}
            >
              {link.label}
            </Link>
          </li>
        ))}
        <li>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="block w-full text-left px-4 py-2.5 text-sm font-crimson text-cream/50 hover:text-crimson transition-colors border-l-2 border-transparent"
          >
            Cerrar sesión
          </button>
        </li>
      </ul>
    </nav>
  )
}
