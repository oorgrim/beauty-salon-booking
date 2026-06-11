import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { Calendar, Clock, Star, User, Plus } from 'lucide-react'
import { formatDate, formatTime, STATUS_LABELS, STATUS_COLORS } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'

export default async function ClientDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'client') redirect('/')

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, services(*), masters(*, profiles(*))')
    .eq('client_id', user.id)
    .order('booking_date', { ascending: false })
    .limit(5)

  const upcoming = bookings?.filter(b => ['pending', 'confirmed'].includes(b.status)) || []
  const past = bookings?.filter(b => ['completed', 'cancelled'].includes(b.status)) || []

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Добро пожаловать, {profile?.full_name?.split(' ')[0] || 'Клиент'} 👋</h1>
              <p className="text-gray-500">Ваши записи и история посещений</p>
            </div>
            <Link href="/booking" className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
              <Plus className="h-4 w-4" /> Записаться
            </Link>
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'Предстоящих', value: upcoming.length, icon: Calendar, color: 'text-blue-600' },
              { label: 'Завершено', value: past.filter(b => b.status === 'completed').length, icon: Clock, color: 'text-green-600' },
            ].map(stat => (
              <div key={stat.label} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <stat.icon className={`mb-2 h-5 w-5 ${stat.color}`} />
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
            <Link href="/client/profile" className="col-span-2 flex items-center gap-3 rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100 hover:ring-brand-200 md:col-span-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-600">
                {profile?.full_name?.[0] || 'К'}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{profile?.full_name}</p>
                <p className="text-sm text-gray-500">{profile?.phone || user.email}</p>
              </div>
            </Link>
          </div>

          {/* Upcoming bookings */}
          <section className="mb-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Предстоящие записи</h2>
              <Link href="/client/bookings" className="text-sm text-brand-600 hover:underline">Все записи</Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="rounded-xl bg-white p-8 text-center ring-1 ring-gray-100">
                <Calendar className="mx-auto mb-3 h-10 w-10 text-gray-300" />
                <p className="text-gray-500">Нет предстоящих записей</p>
                <Link href="/booking" className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm text-white">Записаться</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map(booking => (
                  <div key={booking.id} className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
                    <div className="flex-shrink-0 rounded-lg bg-brand-50 p-3 text-center">
                      <p className="text-xs text-gray-500">{new Date(booking.booking_date).toLocaleDateString('ru-RU', { month: 'short' })}</p>
                      <p className="text-xl font-bold text-brand-600">{new Date(booking.booking_date).getDate()}</p>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{booking.services?.name}</p>
                      <p className="text-sm text-gray-500">{booking.masters?.profiles?.full_name} · {formatTime(booking.start_time)}</p>
                    </div>
                    <Badge className={STATUS_COLORS[booking.status]}>{STATUS_LABELS[booking.status]}</Badge>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
