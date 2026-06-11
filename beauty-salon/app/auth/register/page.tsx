'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Scissors } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '' })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.full_name, phone: form.phone, role: 'client' },
      },
    })
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Аккаунт создан! Войдите в систему.')
      router.push('/auth/login')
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
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Создать аккаунт</h1>
          <p className="mt-1 text-sm text-gray-500">
            Уже есть аккаунт?{' '}
            <Link href="/auth/login" className="font-medium text-brand-600 hover:underline">Войти</Link>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
          <Input label="Имя и фамилия" required value={form.full_name}
            onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Айгерим Бекова" />
          <Input label="Телефон" type="tel" value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+7 (700) 000-00-00" />
          <Input label="Email" type="email" required value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
          <Input label="Пароль" type="password" required minLength={6} value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Минимум 6 символов" />
          <Button type="submit" loading={loading} className="w-full" size="lg">
            Зарегистрироваться
          </Button>
        </form>
      </div>
    </div>
  )
}
