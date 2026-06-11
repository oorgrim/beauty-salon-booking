'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { Upload, Trash2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

export default function MasterPortfolioPage() {
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [profile, setProfile] = useState<any>(null)
  const [master, setMaster] = useState<any>(null)
  const [portfolio, setPortfolio] = useState<any[]>([])
  const [uploading, setUploading] = useState(false)
  const [description, setDescription] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      const { data: m } = await supabase.from('masters').select('*').eq('user_id', user.id).single()
      setProfile(p); setMaster(m)
      if (m) {
        const { data } = await supabase.from('portfolio').select('*').eq('master_id', m.id).order('created_at', { ascending: false })
        setPortfolio(data || [])
      }
    })
  }, [])

  async function uploadPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !master) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `${master.id}/${Date.now()}.${ext}`
    const { error: uploadError } = await supabase.storage.from('portfolio').upload(path, file)
    if (uploadError) { toast.error('Ошибка загрузки'); setUploading(false); return }
    const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(path)
    const { error } = await supabase.from('portfolio').insert({ master_id: master.id, image_url: publicUrl, description })
    if (error) toast.error('Ошибка сохранения')
    else {
      toast.success('Фото добавлено!')
      const { data } = await supabase.from('portfolio').select('*').eq('master_id', master.id).order('created_at', { ascending: false })
      setPortfolio(data || [])
      setDescription('')
    }
    setUploading(false)
  }

  async function deleteItem(item: any) {
    if (!confirm('Удалить фото?')) return
    const path = item.image_url.split('/portfolio/')[1]
    await supabase.storage.from('portfolio').remove([path])
    await supabase.from('portfolio').delete().eq('id', item.id)
    setPortfolio(portfolio.filter(p => p.id !== item.id))
    toast.success('Удалено')
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/master/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Портфолио</h1>
          </div>

          {/* Upload */}
          <div className="mb-8 rounded-xl bg-white p-5 ring-1 ring-gray-100">
            <h3 className="mb-4 font-semibold text-gray-900">Добавить работу</h3>
            <Textarea
              label="Описание (необязательно)"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Коррекция + окрашивание, балаяж..."
              rows={2}
              className="mb-4"
            />
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
            <Button onClick={() => fileRef.current?.click()} loading={uploading} variant="outline">
              <Upload className="h-4 w-4" /> Загрузить фото
            </Button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {portfolio.map(item => (
              <div key={item.id} className="group relative overflow-hidden rounded-xl bg-white ring-1 ring-gray-100">
                <div className="aspect-square">
                  <Image src={item.image_url} alt={item.description || ''} fill className="object-cover" />
                </div>
                {item.description && (
                  <div className="p-3">
                    <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                  </div>
                )}
                <button
                  onClick={() => deleteItem(item)}
                  className="absolute right-2 top-2 rounded-lg bg-red-500 p-1.5 text-white opacity-0 transition group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            {portfolio.length === 0 && (
              <div className="col-span-2 rounded-xl bg-white p-10 text-center text-gray-400 ring-1 ring-gray-100 md:col-span-3">
                Портфолио пусто. Добавьте первую работу!
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
