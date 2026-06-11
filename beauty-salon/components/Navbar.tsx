'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Scissors, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'

interface NavbarProps {
  profile?: Profile | null
}

export function Navbar({ profile }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const dashboardHref =
    profile?.role === 'admin' ? '/admin' :
    profile?.role === 'master' ? '/master/dashboard' : '/client/dashboard'

  return (
    <nav className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-brand-600">
          <Scissors className="h-6 w-6" />
          <span className="text-lg font-bold tracking-tight">
            {process.env.NEXT_PUBLIC_SALON_NAME || 'Студия красоты'}
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-6 md:flex">
          <Link href="/#services" className="text-sm text-gray-600 hover:text-brand-600">Услуги</Link>
          <Link href="/#masters" className="text-sm text-gray-600 hover:text-brand-600">Мастера</Link>
          <Link href="/#reviews" className="text-sm text-gray-600 hover:text-brand-600">Отзывы</Link>
          <Link href="/#contacts" className="text-sm text-gray-600 hover:text-brand-600">Контакты</Link>

          {profile ? (
            <div className="flex items-center gap-3">
              <Link href={dashboardHref} className="flex items-center gap-1.5 text-sm text-gray-700 hover:text-brand-600">
                <LayoutDashboard className="h-4 w-4" />
                Кабинет
              </Link>
              <button onClick={handleSignOut} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600">
                <LogOut className="h-4 w-4" />
                Выйти
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth/login" className="rounded-lg px-4 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50">
                Войти
              </Link>
              <Link href="/booking" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
                Записаться
              </Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t bg-white px-4 pb-4 md:hidden">
          <div className="flex flex-col gap-3 pt-3">
            <Link href="/#services" onClick={() => setOpen(false)} className="text-sm text-gray-700">Услуги</Link>
            <Link href="/#masters" onClick={() => setOpen(false)} className="text-sm text-gray-700">Мастера</Link>
            <Link href="/#reviews" onClick={() => setOpen(false)} className="text-sm text-gray-700">Отзывы</Link>
            <Link href="/#contacts" onClick={() => setOpen(false)} className="text-sm text-gray-700">Контакты</Link>
            {profile ? (
              <>
                <Link href={dashboardHref} onClick={() => setOpen(false)} className="text-sm font-medium text-brand-600">Личный кабинет</Link>
                <button onClick={handleSignOut} className="text-left text-sm text-red-600">Выйти</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" onClick={() => setOpen(false)} className="text-sm text-brand-600">Войти</Link>
                <Link href="/booking" onClick={() => setOpen(false)} className="rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-medium text-white">Записаться</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
