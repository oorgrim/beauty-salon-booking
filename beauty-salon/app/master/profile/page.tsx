'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Upload } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MasterProfilePage() {
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<any>(null)
  const [master, setMaster] = useState<any>(null)
  const [form, setForm] = useState({ full_name: '', phone: '', bio: '', photo_url: '' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      const { data: m } = await supabase.from('masters').select('*').eq('user_id', user.id).single()
      setProfile(p); setMaster(m)
      setForm({ full_name: p?.full_name || '', phone: p?.phone || '', bio: m?.bio || '', photo_url: m?.photo_url || '' })
    })
  }, [])

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !profile) return
    const path = `${profile.id}/${Date.now()}.${file.name.split('.').pop()}`
    const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (error) { toast.error('Ошибка загрузки фото'); return }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
    setForm({ ...form, photo_url: publicUrl })
    toast.success('Фото загружено')
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.from('profiles').update({ full_name: form.full_name, phone: form.phone }).eq('id', profile.id)
    await supabase.from('masters').update({ bio: form.bio, photo_url: form.photo_url }).eq('id', master.id)
    toast.success('Профиль сохранён')
    setLoading(false)
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-lg px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/master/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Мой профиль</h1>
          </div>
          <form onSubmit={save} className="space-y-5 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-3">
              <div className="relative h-24 w-24 overflow-hidden rounded-full bg-brand-100">
                {form.photo_url ? (
                  <Image src={form.photo_url} alt="" fill className="object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-brand-400">
                    {form.full_name[0] || 'М'}
                  </div>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <Upload className="h-4 w-4" /> Сменить фото
              </Button>
            </div>
            <Input label="Имя и фамилия" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
            <Input label="Телефон" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <Textarea label="О себе" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={4} placeholder="Опыт работы, специализация..." />
            <Button type="submit" loading={loading} className="w-full">Сохранить</Button>
          </form>
        </div>
      </main>
    </>
  )
}
