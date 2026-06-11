'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Scissors } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword(form)
    if (error) {
      toast.error('Неверный email или пароль')
    } else {
      toast.success('Добро пожаловать!')
      router.push('/')
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-brand-600">
            <Scissors className="h-8 w-8" />
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Войти в аккаунт</h1>
          <p className="mt-1 text-sm text-gray-500">
            Нет аккаунта?{' '}
            <Link href="/auth/register" className="font-medium text-brand-600 hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
          />
          <Input
            label="Пароль"
            type="password"
            required
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Войти
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-gray-400">
          <Link href="/" className="hover:underline">← На главную</Link>
        </p>
      </div>
    </div>
  )
}
