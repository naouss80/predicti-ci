'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Wallet } from 'lucide-react'

const ITEMS = [
  { href: '/home', label: 'Accueil', icon: Home },
  { href: '/portfolio', label: 'Portefeuille', icon: Wallet },
] as const

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="sticky bottom-0 z-10 mt-auto border-t border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <ul className="grid grid-cols-2">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 py-3 text-[11px] font-semibold transition-colors ${
                  active ? 'text-accent' : 'text-muted'
                }`}
              >
                <Icon size={22} strokeWidth={active ? 2.5 : 2} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
