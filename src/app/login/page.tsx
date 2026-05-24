import { redirect } from 'next/navigation'

import { getCurrentUser } from '@/lib/session'
import { LoginForm } from './LoginForm'

export default async function LoginPage() {
  const user = await getCurrentUser()
  if (user) redirect('/home')

  return (
    <main className="flex flex-1 flex-col px-6 pb-8 pt-16">
      <div className="mb-12 flex flex-col items-center">
        <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-accent shadow-[0_8px_32px_-8px_rgba(255,107,43,0.6)]">
          <span className="text-2xl font-black text-bg">P</span>
        </div>
        <h1 className="text-3xl font-black tracking-tight">
          PRÉDICT <span className="text-accent">CI</span>
        </h1>
        <p className="mt-2 text-sm text-muted">Pariez sur l&apos;actualité ivoirienne</p>
      </div>

      <LoginForm />

      <p className="mt-auto pt-12 text-center text-[11px] text-muted">
        Mode démo · Solde de départ&nbsp;: 10 000 XOF
      </p>
    </main>
  )
}
