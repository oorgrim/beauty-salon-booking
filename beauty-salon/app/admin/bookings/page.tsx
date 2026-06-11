'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatDate, formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function AdminBookingsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [bookings, setBookings] = useState<any[]>([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
    })
    fetchBookings()
  }, [])

  async function fetchBookings() {
    const { data } = await supabase
      .from('bookings')
      .select('*, services(*), profiles(*), masters(*, profiles(*))')
      .order('booking_date', { ascending: false })
    setBookings(data || [])
  }

  async function updateStatus(bookingId: string, status: string) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', bookingId)
    if (error) toast.error('Ошибка')
    else { toast.success('Статус обновлён'); fetchBookings() }
  }

  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter)

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/admin" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Записи</h1>
          </div>

          {/* Filters */}
          <div className="mb-6 flex flex-wrap gap-2">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(s => (
              <button key={s} onClick={() => setFilter(s)}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${filter === s ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 hover:bg-brand-50'}`}>
                {s === 'all' ? 'Все' : STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filtered.map(b => (
              <div key={b.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="flex flex-wrap items-start gap-4">
                  <div className="flex-1 min-w-48">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{b.services?.name}</span>
                      <Badge className={STATUS_COLORS[b.status]}>{STATUS_LABELS[b.status]}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      📅 {formatDate(b.booking_date)} · {formatTime(b.start_time)}
                    </p>
                    <p className="text-sm text-gray-500">👤 {b.profiles?.full_name} · {b.profiles?.phone}</p>
                    <p className="text-sm text-gray-500">✂️ {b.masters?.profiles?.full_name}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {b.status === 'pending' && (
                      <>
                        <Button size="sm" onClick={() => updateStatus(b.id, 'confirmed')}>Подтвердить</Button>
                        <Button size="sm" variant="danger" onClick={() => updateStatus(b.id, 'cancelled')}>Отменить</Button>
                      </>
                    )}
                    {b.status === 'confirmed' && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => updateStatus(b.id, 'completed')}>Завершить</Button>
                        <Button size="sm" variant="danger" onClick={() => updateStatus(b.id, 'cancelled')}>Отменить</Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="rounded-xl bg-white p-10 text-center text-gray-400 ring-1 ring-gray-100">Записей нет</div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
