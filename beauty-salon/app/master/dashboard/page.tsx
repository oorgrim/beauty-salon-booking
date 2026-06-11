import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { Calendar, Users, Clock, ImageIcon } from 'lucide-react'
import { formatDate, formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'

export default async function MasterDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'master') redirect('/')

  const { data: master } = await supabase.from('masters').select('*').eq('user_id', user.id).single()
  if (!master) redirect('/')

  const today = new Date().toISOString().slice(0, 10)

  const { data: todayBookings } = await supabase
    .from('bookings')
    .select('*, services(*), profiles(*)')
    .eq('master_id', master.id)
    .eq('booking_date', today)
    .in('status', ['pending', 'confirmed'])
    .order('start_time')

  const { data: upcomingBookings } = await supabase
    .from('bookings')
    .select('*, services(*), profiles(*)')
    .eq('master_id', master.id)
    .gte('booking_date', today)
    .in('status', ['pending', 'confirmed'])
    .order('booking_date')
    .limit(10)

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <h1 className="mb-8 text-2xl font-bold text-gray-900">Кабинет мастера</h1>

          {/* Quick links */}
          <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Расписание', href: '/master/schedule', icon: Calendar, color: 'bg-blue-50 text-blue-600' },
              { label: 'Все записи', href: '/master/bookings', icon: Users, color: 'bg-green-50 text-green-600' },
              { label: 'Портфолио', href: '/master/portfolio', icon: ImageIcon, color: 'bg-purple-50 text-purple-600' },
              { label: 'Профиль', href: '/master/profile', icon: Clock, color: 'bg-orange-50 text-orange-600' },
            ].map(item => (
              <Link key={item.href} href={item.href} className="flex flex-col items-center gap-2 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 hover:ring-brand-200">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </Link>
            ))}
          </div>

          {/* Today */}
          <section className="mb-8">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Сегодня</h2>
            {!todayBookings?.length ? (
              <div className="rounded-xl bg-white p-6 text-center text-gray-400 ring-1 ring-gray-100">
                Записей на сегодня нет
              </div>
            ) : (
              <div className="space-y-3">
                {todayBookings.map(b => (
                  <div key={b.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
                    <div className="text-center">
                      <p className="text-xl font-bold text-brand-600">{formatTime(b.start_time)}</p>
                      <p className="text-xs text-gray-400">– {formatTime(b.end_time)}</p>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{b.services?.name}</p>
                      <p className="text-sm text-gray-500">{b.profiles?.full_name} · {b.profiles?.phone}</p>
                    </div>
                    <Badge className={STATUS_COLORS[b.status]}>{STATUS_LABELS[b.status]}</Badge>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming */}
          <section>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Ближайшие записи</h2>
            <div className="space-y-3">
              {upcomingBookings?.filter(b => b.booking_date !== today).slice(0, 5).map(b => (
                <div key={b.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
                  <div className="flex-shrink-0 rounded-lg bg-gray-50 px-3 py-2 text-center">
                    <p className="text-xs text-gray-400">{new Date(b.booking_date).toLocaleDateString('ru-RU', { month: 'short' })}</p>
                    <p className="text-xl font-bold text-gray-900">{new Date(b.booking_date).getDate()}</p>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{b.services?.name}</p>
                    <p className="text-sm text-gray-500">{b.profiles?.full_name} · {formatTime(b.start_time)}</p>
                  </div>
                  <Badge className={STATUS_COLORS[b.status]}>{STATUS_LABELS[b.status]}</Badge>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
