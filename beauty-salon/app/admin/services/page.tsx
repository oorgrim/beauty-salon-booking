'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Input, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Badge } from '@/components/ui/Badge'
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react'
import { formatPrice, formatDuration } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function AdminServicesPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])
  const [masters, setMasters] = useState<any[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', duration: '60', category: '', is_active: true })
  const [selectedMasters, setSelectedMasters] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
      fetchData()
    })
  }, [])

  async function fetchData() {
    const [{ data: svcs }, { data: msrs }, { data: sm }] = await Promise.all([
      supabase.from('services').select('*').is('deleted_at', null).order('category').order('name'),
      supabase.from('masters').select('*, profiles(*)').eq('is_active', true),
      supabase.from('service_masters').select('*'),
    ])
    const svcsWithMasters = svcs?.map(s => ({ ...s, master_ids: sm?.filter(r => r.service_id === s.id).map(r => r.master_id) || [] })) || []
    setServices(svcsWithMasters)
    setMasters(msrs || [])
  }

  function openAdd() {
    setEditing(null)
    setForm({ name: '', description: '', price: '', duration: '60', category: '', is_active: true })
    setSelectedMasters([])
    setModalOpen(true)
  }

  function openEdit(service: any) {
    setEditing(service)
    setForm({ name: service.name, description: service.description || '', price: String(service.price), duration: String(service.duration), category: service.category || '', is_active: service.is_active })
    setSelectedMasters(service.master_ids || [])
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.name || !form.price) { toast.error('Заполните название и цену'); return }
    setLoading(true)
    const payload = { name: form.name, description: form.description, price: parseFloat(form.price), duration: parseInt(form.duration), category: form.category, is_active: form.is_active }

    let serviceId: string
    if (editing) {
      await supabase.from('services').update(payload).eq('id', editing.id)
      serviceId = editing.id
    } else {
      const { data } = await supabase.from('services').insert(payload).select().single()
      serviceId = data!.id
    }

    // Sync masters
    await supabase.from('service_masters').delete().eq('service_id', serviceId)
    if (selectedMasters.length) {
      await supabase.from('service_masters').insert(selectedMasters.map(mid => ({ service_id: serviceId, master_id: mid })))
    }

    toast.success(editing ? 'Услуга обновлена' : 'Услуга добавлена')
    setModalOpen(false)
    fetchData()
    setLoading(false)
  }

  async function handleDelete(service: any) {
    const { count } = await supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('service_id', service.id).in('status', ['pending', 'confirmed'])
    if (count && count > 0) {
      toast.error(`Нельзя удалить: есть ${count} активных записей`)
      return
    }
    if (!confirm(`Удалить услугу "${service.name}"?`)) return
    await supabase.from('services').update({ deleted_at: new Date().toISOString(), is_active: false }).eq('id', service.id)
    fetchData(); toast.success('Удалено')
  }

  function toggleMaster(id: string) {
    setSelectedMasters(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id])
  }

  const CATEGORIES = ['Волосы', 'Ногти', 'Брови и ресницы', 'Уход за лицом', 'Массаж', 'Другое']

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/admin" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
              <h1 className="text-2xl font-bold text-gray-900">Услуги</h1>
            </div>
            <Button onClick={openAdd}><Plus className="h-4 w-4" /> Добавить</Button>
          </div>

          <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
            <table className="w-full text-sm">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Название</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 hidden sm:table-cell">Категория</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Цена</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Длит.</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Статус</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {services.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{s.name}</td>
                    <td className="px-4 py-3 text-gray-500 hidden sm:table-cell">{s.category}</td>
                    <td className="px-4 py-3 font-semibold text-brand-600">{formatPrice(s.price)}</td>
                    <td className="px-4 py-3 text-gray-500 hidden md:table-cell">{formatDuration(s.duration)}</td>
                    <td className="px-4 py-3">
                      <Badge className={s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}>
                        {s.is_active ? 'Активна' : 'Откл.'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(s)} className="rounded-lg p-1.5 hover:bg-brand-50 text-gray-500 hover:text-brand-600">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(s)} className="rounded-lg p-1.5 hover:bg-red-50 text-gray-500 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Service modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Редактировать услугу' : 'Новая услуга'} size="lg">
        <div className="space-y-4">
          <Input label="Название *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Стрижка женская" />
          <Textarea label="Описание" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Цена (тенге) *" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Длительность (мин)</label>
              <select value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                {[30, 45, 60, 75, 90, 105, 120, 150, 180].map(d => <option key={d} value={d}>{d} мин</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Категория</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option value="">Без категории</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Masters */}
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Мастера</p>
            <div className="grid grid-cols-2 gap-2">
              {masters.map(m => (
                <label key={m.id} className="flex items-center gap-2 rounded-lg border p-2 cursor-pointer hover:bg-brand-50">
                  <input type="checkbox" checked={selectedMasters.includes(m.id)} onChange={() => toggleMaster(m.id)} className="accent-brand-600" />
                  <span className="text-sm">{m.profiles?.full_name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input type="checkbox" id="active" checked={form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} className="accent-brand-600" />
            <label htmlFor="active" className="text-sm text-gray-700">Услуга активна</label>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} loading={loading} className="flex-1">Сохранить</Button>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Отмена</Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
