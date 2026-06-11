'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Navbar } from '@/components/Navbar'
import toast from 'react-hot-toast'

export default function ClientProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [form, setForm] = useState({ full_name: '', phone: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.push('/auth/login'); return }
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(data)
      setForm({ full_name: data?.full_name || '', phone: data?.phone || '' })
    })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.from('profiles').update(form).eq('id', profile.id)
    if (error) toast.error('Ошибка сохранения')
    else toast.success('Профиль обновлён')
    setLoading(false)
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/client/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Профиль</h1>
          </div>
          <form onSubmit={handleSave} className="space-y-5 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
            <Input label="Имя и фамилия" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
            <Input label="Телефон" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <Button type="submit" loading={loading} className="w-full">Сохранить</Button>
          </form>
        </div>
      </main>
    </>
  )
}
