import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { formatDate, formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'

export default async function MasterBookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'master') redirect('/')

  const { data: master } = await supabase.from('masters').select('*').eq('user_id', user.id).single()

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, services(*), profiles(*)')
    .eq('master_id', master?.id)
    .order('booking_date', { ascending: false })

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/master/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Все записи</h1>
          </div>
          <div className="space-y-3">
            {(!bookings || bookings.length === 0) && (
              <div className="rounded-xl bg-white p-10 text-center text-gray-400 ring-1 ring-gray-100">Записей пока нет</div>
            )}
            {bookings?.map(b => (
              <div key={b.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{b.services?.name}</span>
                      <Badge className={STATUS_COLORS[b.status]}>{STATUS_LABELS[b.status]}</Badge>
                    </div>
                    <p className="text-sm text-gray-500">{formatDate(b.booking_date)} · {formatTime(b.start_time)}–{formatTime(b.end_time)}</p>
                    <p className="text-sm text-gray-500">Клиент: {b.profiles?.full_name} · {b.profiles?.phone}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}
