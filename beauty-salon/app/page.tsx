import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { formatPrice, formatDuration } from '@/lib/utils'
import { Star, Phone, MapPin, Clock, Scissors, Instagram, MessageCircle } from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('is_active', true)
    .is('deleted_at', null)
    .limit(6)

  const { data: masters } = await supabase
    .from('masters')
    .select('*, profiles(*)')
    .eq('is_active', true)
    .limit(4)

  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(*)')
    .eq('is_visible', true)
    .order('created_at', { ascending: false })
    .limit(6)

  const avgRating = reviews?.length
    ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1)
    : null

  return (
    <>
      <Navbar profile={profile} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-pink-50 py-20 md:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-sm font-medium text-brand-700">
            <Scissors className="h-4 w-4" />
            Профессиональный уход
          </div>
          <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-gray-900 md:text-6xl">
            {process.env.NEXT_PUBLIC_SALON_NAME || 'Студия красоты'}
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-gray-600">
            Запишитесь онлайн к лучшим мастерам города. Волосы, ногти, брови — всё в одном месте.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/booking"
              className="rounded-xl bg-brand-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-brand-200 transition hover:bg-brand-700 hover:shadow-xl"
            >
              Записаться онлайн
            </Link>
            <a
              href={`tel:${process.env.NEXT_PUBLIC_SALON_PHONE}`}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-8 py-4 text-lg font-semibold text-gray-700 shadow-sm hover:border-brand-300 hover:text-brand-600"
            >
              <Phone className="h-5 w-5" />
              Позвонить
            </a>
          </div>
          {avgRating && (
            <div className="mt-10 flex items-center justify-center gap-2 text-sm text-gray-600">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`h-4 w-4 ${i <= Math.round(Number(avgRating)) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <span><strong>{avgRating}</strong> из 5 · {reviews?.length} отзывов</span>
            </div>
          )}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">Наши услуги</h2>
            <p className="mt-2 text-gray-500">Профессиональный уход по доступным ценам</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services?.map(service => (
              <div key={service.id} className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-brand-200 hover:shadow-md">
                <div className="mb-3 inline-flex rounded-xl bg-brand-50 p-3">
                  <Scissors className="h-6 w-6 text-brand-600" />
                </div>
                <h3 className="mb-1 text-lg font-semibold text-gray-900">{service.name}</h3>
                {service.description && (
                  <p className="mb-4 text-sm text-gray-500 line-clamp-2">{service.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-brand-600">{formatPrice(service.price)}</span>
                  <div className="flex items-center gap-1 text-sm text-gray-400">
                    <Clock className="h-4 w-4" />
                    {formatDuration(service.duration)}
                  </div>
                </div>
                <Link
                  href={`/booking?service=${service.id}`}
                  className="mt-4 block rounded-xl bg-brand-50 py-2 text-center text-sm font-medium text-brand-600 transition hover:bg-brand-100"
                >
                  Записаться
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MASTERS */}
      <section id="masters" className="bg-brand-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">Наши мастера</h2>
            <p className="mt-2 text-gray-500">Профессионалы с многолетним опытом</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {masters?.map(master => (
              <div key={master.id} className="rounded-2xl bg-white p-6 text-center shadow-sm">
                <div className="mx-auto mb-4 h-24 w-24 overflow-hidden rounded-full bg-brand-100">
                  {master.photo_url ? (
                    <Image src={master.photo_url} alt={master.profiles?.full_name || ''} width={96} height={96} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-brand-400">
                      {master.profiles?.full_name?.[0] || 'М'}
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-gray-900">{master.profiles?.full_name}</h3>
                {master.bio && <p className="mt-1 text-sm text-gray-500 line-clamp-3">{master.bio}</p>}
                <Link href={`/booking?master=${master.id}`} className="mt-4 block rounded-xl bg-brand-50 py-2 text-sm font-medium text-brand-600 hover:bg-brand-100">
                  Записаться
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      {reviews && reviews.length > 0 && (
        <section id="reviews" className="py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">Отзывы</h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map(review => (
                <div key={review.id} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                  <div className="mb-3 flex items-center gap-1">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className={`h-4 w-4 ${i <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  {review.comment && <p className="mb-4 text-sm text-gray-700">"{review.comment}"</p>}
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-600">
                      {review.profiles?.full_name?.[0] || 'К'}
                    </div>
                    <span className="text-sm font-medium text-gray-700">{review.profiles?.full_name || 'Клиент'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACTS */}
      <section id="contacts" className="bg-gray-900 py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2">
            <div>
              <h2 className="mb-6 text-3xl font-bold">Контакты</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 text-brand-400" />
                  <div>
                    <p className="font-medium">Адрес</p>
                    <p className="text-gray-400">{process.env.NEXT_PUBLIC_SALON_ADDRESS || 'г. Алматы'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 text-brand-400" />
                  <div>
                    <p className="font-medium">Телефон</p>
                    <a href={`tel:${process.env.NEXT_PUBLIC_SALON_PHONE}`} className="text-gray-400 hover:text-white">
                      {process.env.NEXT_PUBLIC_SALON_PHONE || '+7 (700) 000-00-00'}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 text-brand-400" />
                  <div>
                    <p className="font-medium">Режим работы</p>
                    <p className="text-gray-400">Пн–Сб: 09:00 – 20:00</p>
                    <p className="text-gray-400">Вс: 10:00 – 18:00</p>
                  </div>
                </div>
              </div>
              <div className="mt-8 flex gap-4">
                <a href="#" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_KASPI_PHONE}`}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/20 hover:bg-green-500/40"
                >
                  <MessageCircle className="h-5 w-5 text-green-400" />
                </a>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h3 className="mb-4 text-xl font-semibold">Записаться прямо сейчас</h3>
                <p className="mb-6 text-gray-400">Выберите удобное время и мастера за несколько кликов</p>
                <Link href="/booking" className="inline-block rounded-xl bg-brand-600 px-8 py-4 font-semibold text-white hover:bg-brand-700">
                  Онлайн-запись
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-950 py-6 text-center text-sm text-gray-500">
        <p>© {new Date().getFullYear()} {process.env.NEXT_PUBLIC_SALON_NAME || 'Студия красоты'}. Все права защищены.</p>
      </footer>
    </>
  )
}
