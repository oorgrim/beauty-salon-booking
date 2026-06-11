'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Service, Master } from '@/lib/types'
import { ServiceStep } from './ServiceStep'
import { MasterStep } from './MasterStep'
import { DateTimeStep } from './DateTimeStep'
import { KaspiPayment } from './KaspiPayment'
import { createClient } from '@/lib/supabase/client'

interface Props {
  services: Service[]
  masters: Master[]
  serviceMasters: { service_id: string; master_id: string }[]
  userId: string
  preselectedService?: string
  preselectedMaster?: string
}

const STEPS = ['Услуга', 'Мастер', 'Дата и время', 'Оплата']

export function BookingWizard({ services, masters, serviceMasters, userId, preselectedService, preselectedMaster }: Props) {
  const router = useRouter()
  const supabase = createClient()

  const [step, setStep] = useState(preselectedService ? 1 : 0)
  const [selectedService, setSelectedService] = useState<Service | null>(
    preselectedService ? services.find(s => s.id === preselectedService) || null : null
  )
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(
    preselectedMaster ? masters.find(m => m.id === preselectedMaster) || null : null
  )
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; start: string; end: string; slotId?: string } | null>(null)
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [bookingAmount, setBookingAmount] = useState(0)
  const [done, setDone] = useState(false)

  const availableMasters = selectedService
    ? masters.filter(m => serviceMasters.some(sm => sm.service_id === selectedService.id && sm.master_id === m.id))
    : masters

  async function createBooking() {
    if (!selectedService || !selectedMaster || !selectedSlot) return

    const endTime = calcEndTime(selectedSlot.start, selectedService.duration)

    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        client_id: userId,
        master_id: selectedMaster.id,
        service_id: selectedService.id,
        slot_id: selectedSlot.slotId || null,
        booking_date: selectedSlot.date,
        start_time: selectedSlot.start,
        end_time: endTime,
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      toast.error('Ошибка при создании записи: ' + error.message)
      return
    }

    // Create payment record
    const deposit = Math.round(selectedService.price * 0.3)
    await supabase.from('payments').insert({
      booking_id: booking.id,
      amount: deposit,
      status: 'pending',
      payment_method: 'kaspi',
    })

    setBookingId(booking.id)
    setBookingAmount(deposit)
    setStep(3)
  }

  function calcEndTime(start: string, durationMin: number): string {
    const [h, m] = start.split(':').map(Number)
    const total = h * 60 + m + durationMin
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  }

  async function confirmPayment() {
    if (!bookingId) return
    await supabase.from('bookings').update({ status: 'confirmed' }).eq('id', bookingId)
    await supabase.from('payments').update({ status: 'paid', confirmed_at: new Date().toISOString() }).eq('booking_id', bookingId)
    setDone(true)
    toast.success('Запись подтверждена!')
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">
        <CheckCircle className="mx-auto mb-4 h-16 w-16 text-green-500" />
        <h2 className="mb-2 text-2xl font-bold text-gray-900">Запись подтверждена!</h2>
        <p className="mb-6 text-gray-500">Ждём вас в указанное время. До встречи!</p>
        <button onClick={() => router.push('/client/bookings')} className="rounded-xl bg-brand-600 px-6 py-3 font-medium text-white hover:bg-brand-700">
          Мои записи
        </button>
      </div>
    )
  }

  return (
    <div>
      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
              i < step ? 'bg-brand-600 text-white' : i === step ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-gray-100 text-gray-400'
            }`}>
              {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-sm ${i === step ? 'font-semibold text-gray-900' : 'text-gray-400'}`}>{label}</span>
            {i < STEPS.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300" />}
          </div>
        ))}
      </div>

      {/* Steps */}
      {step === 0 && (
        <ServiceStep
          services={services}
          selected={selectedService}
          onSelect={s => { setSelectedService(s); setSelectedMaster(null); setSelectedSlot(null); setStep(1) }}
        />
      )}
      {step === 1 && (
        <MasterStep
          masters={availableMasters}
          selected={selectedMaster}
          onSelect={m => { setSelectedMaster(m); setSelectedSlot(null); setStep(2) }}
          onBack={() => setStep(0)}
        />
      )}
      {step === 2 && selectedMaster && selectedService && (
        <DateTimeStep
          masterId={selectedMaster.id}
          serviceDuration={selectedService.duration}
          selected={selectedSlot}
          onSelect={slot => setSelectedSlot(slot)}
          onBack={() => setStep(1)}
          onNext={createBooking}
        />
      )}
      {step === 3 && bookingId && (
        <KaspiPayment
          amount={bookingAmount}
          serviceName={selectedService?.name || ''}
          masterName={selectedMaster?.profiles?.full_name || ''}
          date={selectedSlot?.date || ''}
          time={selectedSlot?.start || ''}
          onConfirm={confirmPayment}
          onBack={() => setStep(2)}
        />
      )}
    </div>
  )
}
