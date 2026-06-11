import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import Link from 'next/link'
import { formatDate, formatTime, STATUS_LABELS, STATUS_COLORS, formatPrice } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { CancelBookingButton } from '@/components/CancelBookingButton'
import { ReviewButton } from '@/components/ReviewButton'

export default async function ClientBookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()

  const { data: bookings } = await supabase
    .from('bookings')
    .select('*, services(*), masters(*, profiles(*))')
    .eq('client_id', user.id)
    .order('booking_date', { ascending: false })

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/client/dashboard" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Мои записи</h1>
          </div>

          <div className="space-y-4">
            {(!bookings || bookings.length === 0) && (
              <div className="rounded-xl bg-white p-10 text-center ring-1 ring-gray-100">
                <p className="mb-4 text-gray-500">У вас ещё нет записей</p>
                <Link href="/booking" className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700">
                  Записаться
                </Link>
              </div>
            )}
            {bookings?.map(booking => (
              <div key={booking.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">{booking.services?.name}</h3>
                      <Badge className={STATUS_COLORS[booking.status]}>{STATUS_LABELS[booking.status]}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">
                      {formatDate(booking.booking_date)} в {formatTime(booking.start_time)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Мастер: {booking.masters?.profiles?.full_name}
                    </p>
                    <p className="mt-1 text-sm font-medium text-brand-600">
                      {booking.services && formatPrice(booking.services.price)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    {booking.status === 'pending' && (
                      <CancelBookingButton bookingId={booking.id} />
                    )}
                    {booking.status === 'completed' && (
                      <ReviewButton bookingId={booking.id} masterId={booking.master_id} clientId={user.id} />
                    )}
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
