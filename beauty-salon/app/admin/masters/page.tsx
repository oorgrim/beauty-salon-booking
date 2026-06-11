'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit2, Trash2, UserX, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminMastersPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [masters, setMasters] = useState<any[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', full_name: '', phone: '', bio: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
      fetchMasters()
    })
  }, [])

  async function fetchMasters() {
    const { data } = await supabase.from('masters').select('*, profiles(*)').order('created_at', { ascending: false })
    setMasters(data || [])
  }

  async function handleCreate() {
    if (!form.email || !form.password || !form.full_name) { toast.error('Заполните обязательные поля'); return }
    setLoading(true)
    // Sign up master via API route
    const res = await fetch('/api/admin/create-master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) toast.error(data.error || 'Ошибка')
    else { toast.success('Мастер создан'); setModalOpen(false); fetchMasters() }
    setLoading(false)
  }

  async function toggleActive(master: any) {
    await supabase.from('masters').update({ is_active: !master.is_active }).eq('id', master.id)
    fetchMasters()
  }

  async function deleteMaster(master: any) {
    if (!confirm(`Удалить мастера ${master.profiles?.full_name}?`)) return
    await supabase.from('masters').delete().eq('id', master.id)
    fetchMasters(); toast.success('Удалено')
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
              <h1 className="text-2xl font-bold text-gray-900">Мастера</h1>
            </div>
            <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Добавить мастера</Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {masters.map(master => (
              <div key={master.id} className="flex items-start gap-4 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-brand-100">
                  {master.photo_url ? (
                    <Image src={master.photo_url} alt="" width={56} height={56} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xl font-bold text-brand-400">
                      {master.profiles?.full_name?.[0] || 'М'}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{master.profiles?.full_name}</span>
                    <Badge className={master.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                      {master.is_active ? 'Активен' : 'Откл.'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">{master.profiles?.phone}</p>
                  {master.bio && <p className="mt-1 text-sm text-gray-500 line-clamp-2">{master.bio}</p>}
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => toggleActive(master)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-500 hover:bg-gray-100">
                      {master.is_active ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                      {master.is_active ? 'Деактивировать' : 'Активировать'}
                    </button>
                    <button onClick={() => deleteMaster(master)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-500 hover:bg-red-50">
                      <Trash2 className="h-3.5 w-3.5" /> Удалить
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {masters.length === 0 && (
            <div className="rounded-xl bg-white p-10 text-center text-gray-400 ring-1 ring-gray-100">
              Мастеров пока нет
            </div>
          )}
        </div>
      </main>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Добавить мастера">
        <div className="space-y-4">
          <Input label="Имя и фамилия *" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
          <Input label="Телефон" type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <Input label="Пароль *" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Минимум 6 символов" />
          <Textarea label="О мастере" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} />
          <div className="flex gap-3 pt-2">
            <Button onClick={handleCreate} loading={loading} className="flex-1">Создать</Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Отмена</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
