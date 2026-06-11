import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { Users, Scissors, Calendar, Star, TrendingUp, Clock } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  const today = new Date().toISOString().slice(0, 10)

  const [
    { count: totalClients },
    { count: totalMasters },
    { count: totalServices },
    { count: todayBookings },
    { count: pendingBookings },
    { count: totalReviews },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'client'),
    supabase.from('masters').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('services').select('*', { count: 'exact', head: true }).eq('is_active', true).is('deleted_at', null),
    supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('booking_date', today),
    supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('reviews').select('*', { count: 'exact', head: true }),
  ])

  const { data: recentBookings } = await supabase
    .from('bookings')
    .select('*, services(*), profiles(*), masters(*, profiles(*))')
    .order('created_at', { ascending: false })
    .limit(8)

  const stats = [
    { label: 'Клиентов', value: totalClients || 0, icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Мастеров', value: totalMasters || 0, icon: Users, color: 'text-purple-600 bg-purple-50' },
    { label: 'Услуг', value: totalServices || 0, icon: Scissors, color: 'text-brand-600 bg-brand-50' },
    { label: 'Сегодня', value: todayBookings || 0, icon: Calendar, color: 'text-green-600 bg-green-50' },
    { label: 'Ожидают', value: pendingBookings || 0, icon: Clock, color: 'text-orange-600 bg-orange-50' },
    { label: 'Отзывов', value: totalReviews || 0, icon: Star, color: 'text-yellow-600 bg-yellow-50' },
  ]

  const STATUS_COLORS: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
  }
  const STATUS_LABELS: Record<string, string> = {
    pending: 'Ожидает', confirmed: 'Подтверждена', cancelled: 'Отменена', completed: 'Завершена',
  }

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Панель управления</h1>
          </div>

          {/* Nav links */}
          <div className="mb-8 flex flex-wrap gap-3">
            {[
              { href: '/admin/masters', label: '👤 Мастера' },
              { href: '/admin/services', label: '✂️ Услуги' },
              { href: '/admin/bookings', label: '📅 Записи' },
              { href: '/admin/reviews', label: '⭐ Отзывы' },
            ].map(l => (
              <Link key={l.href} href={l.href} className="rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-gray-700 shadow-sm ring-1 ring-gray-100 hover:ring-brand-300 hover:text-brand-700">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Stats */}
          <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {stats.map(s => (
              <div key={s.label} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className={`mb-2 inline-flex rounded-lg p-2 ${s.color}`}>
                  <s.icon className="h-4 w-4" />
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-sm text-gray-500">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Recent bookings */}
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Последние записи</h2>
              <Link href="/admin/bookings" className="text-sm text-brand-600 hover:underline">Все записи</Link>
            </div>
            <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100">
              <table className="w-full text-sm">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Клиент</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Услуга</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500 hidden md:table-cell">Мастер</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500 hidden sm:table-cell">Дата</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-500">Статус</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentBookings?.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{b.profiles?.full_name}</td>
                      <td className="px-4 py-3 text-gray-600">{b.services?.name}</td>
                      <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{b.masters?.profiles?.full_name}</td>
                      <td className="px-4 py-3 text-gray-600 hidden sm:table-cell">
                        {new Date(b.booking_date).toLocaleDateString('ru-RU')} {b.start_time?.slice(0,5)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[b.status] || 'bg-gray-100 text-gray-600'}`}>
                          {STATUS_LABELS[b.status] || b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}
