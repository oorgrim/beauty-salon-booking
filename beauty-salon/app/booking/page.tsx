import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { BookingWizard } from '@/components/booking/BookingWizard'

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; master?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const params = await searchParams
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
    .order('category')

  const { data: masters } = await supabase
    .from('masters')
    .select('*, profiles(*)')
    .eq('is_active', true)

  const { data: serviceMasters } = await supabase
    .from('service_masters')
    .select('*')

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50 py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="mb-8 text-2xl font-bold text-gray-900 md:text-3xl">Онлайн-запись</h1>
          <BookingWizard
            services={services || []}
            masters={masters || []}
            serviceMasters={serviceMasters || []}
            userId={user.id}
            preselectedService={params.service}
            preselectedMaster={params.master}
          />
        </div>
      </main>
    </>
  )
}
