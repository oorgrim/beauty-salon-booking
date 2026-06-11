'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { generateTimeSlots } from '@/lib/utils'
import { Plus, Trash2, Lock, Unlock } from 'lucide-react'
import { format, addDays } from 'date-fns'
import { ru } from 'date-fns/locale'
import toast from 'react-hot-toast'

export default function MasterSchedulePage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [master, setMaster] = useState<any>(null)
  const [slots, setSlots] = useState<any[]>([])
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [newSlot, setNewSlot] = useState({ start_time: '09:00', end_time: '20:00' })
  const [loading, setLoading] = useState(false)

  const dates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i))

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      const { data: m } = await supabase.from('masters').select('*').eq('user_id', user.id).single()
      setProfile(p); setMaster(m)
    })
  }, [])

  useEffect(() => { if (master) fetchSlots() }, [master, selectedDate])

  async function fetchSlots() {
    const { data } = await supabase.from('available_slots').select('*').eq('master_id', master.id).eq('slot_date', selectedDate).order('start_time')
    setSlots(data || [])
  }

  async function addSlot() {
    if (!master) return
    setLoading(true)
    const { error } = await supabase.from('available_slots').insert({ master_id: master.id, slot_date: selectedDate, ...newSlot })
    if (error) toast.error(error.message.includes('unique') ? 'Этот слот уже существует' : error.message)
    else { toast.success('Слот добавлен'); fetchSlots() }
    setLoading(false)
  }

  async function toggleBlock(slot: any) {
    await supabase.from('available_slots').update({ is_blocked: !slot.is_blocked }).eq('id', slot.id)
    fetchSlots()
  }

  async function deleteSlot(id: string) {
    await supabase.from('available_slots').delete().eq('id', id)
    fetchSlots(); toast.success('Удалено')
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/master/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Расписание</h1>
          </div>

          {/* Date tabs */}
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
            {dates.map(date => {
              const dateStr = format(date, 'yyyy-MM-dd')
              return (
                <button key={dateStr} onClick={() => setSelectedDate(dateStr)}
                  className={`flex flex-shrink-0 flex-col items-center rounded-xl px-3 py-2 text-sm transition ${dateStr === selectedDate ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-brand-50'}`}>
                  <span className="text-xs">{format(date, 'EEE', { locale: ru })}</span>
                  <span className="text-lg font-bold">{format(date, 'd')}</span>
                </button>
              )
            })}
          </div>

          {/* Add slot */}
          <div className="mb-6 rounded-xl bg-white p-5 ring-1 ring-gray-100">
            <h3 className="mb-4 font-semibold text-gray-900">Добавить рабочий слот</h3>
            <div className="flex flex-wrap gap-3">
              <div className="flex-1 min-w-32">
                <label className="mb-1 block text-sm text-gray-500">С</label>
                <select value={newSlot.start_time} onChange={e => setNewSlot({ ...newSlot, start_time: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                  {generateTimeSlots(8, 21, 30).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-32">
                <label className="mb-1 block text-sm text-gray-500">До</label>
                <select value={newSlot.end_time} onChange={e => setNewSlot({ ...newSlot, end_time: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                  {generateTimeSlots(9, 22, 30).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <Button onClick={addSlot} loading={loading} size="sm">
                  <Plus className="h-4 w-4" /> Добавить
                </Button>
              </div>
            </div>
          </div>

          {/* Slots list */}
          <div className="space-y-2">
            {slots.length === 0 && (
              <div className="rounded-xl bg-white p-6 text-center text-gray-400 ring-1 ring-gray-100">
                Нет слотов на этот день. По умолчанию используется расписание 09:00–20:00
              </div>
            )}
            {slots.map(slot => (
              <div key={slot.id} className={`flex items-center justify-between rounded-xl p-4 ring-1 ${slot.is_blocked ? 'bg-red-50 ring-red-100' : 'bg-white ring-gray-100'}`}>
                <div>
                  <span className="font-semibold text-gray-900">{slot.start_time.slice(0,5)} – {slot.end_time.slice(0,5)}</span>
                  {slot.is_blocked && <span className="ml-2 text-sm text-red-500">заблокировано</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => toggleBlock(slot)} className="rounded-lg p-2 hover:bg-gray-100" title={slot.is_blocked ? 'Разблокировать' : 'Заблокировать'}>
                    {slot.is_blocked ? <Unlock className="h-4 w-4 text-green-600" /> : <Lock className="h-4 w-4 text-orange-500" />}
                  </button>
                  <button onClick={() => deleteSlot(slot.id)} className="rounded-lg p-2 hover:bg-red-50">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
