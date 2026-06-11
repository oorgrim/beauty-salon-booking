'use client'
import { useState, useEffect } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { createClient } from '@/lib/supabase/client'
import { format, addDays, startOfDay, isBefore } from 'date-fns'
import { ru } from 'date-fns/locale'
import { generateTimeSlots } from '@/lib/utils'

interface Props {
  masterId: string
  serviceDuration: number
  selected: { date: string; start: string; end: string; slotId?: string } | null
  onSelect: (slot: { date: string; start: string; end: string; slotId?: string }) => void
  onBack: () => void
  onNext: () => void
}

export function DateTimeStep({ masterId, serviceDuration, selected, onSelect, onBack, onNext }: Props) {
  const supabase = createClient()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string>(selected?.date || '')
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [bookedTimes, setBookedTimes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const dates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i))

  useEffect(() => {
    if (!selectedDate) return
    fetchAvailability(selectedDate)
  }, [selectedDate])

  async function fetchAvailability(date: string) {
    setLoading(true)
    // Get master's available slots for this date
    const { data: slots } = await supabase
      .from('available_slots')
      .select('*')
      .eq('master_id', masterId)
      .eq('slot_date', date)
      .eq('is_blocked', false)

    // Get existing bookings for this master on this date
    const { data: bookings } = await supabase
      .from('bookings')
      .select('start_time, end_time')
      .eq('master_id', masterId)
      .eq('booking_date', date)
      .in('status', ['pending', 'confirmed'])

    setBookedTimes(bookings?.map(b => b.start_time.slice(0, 5)) || [])

    if (slots && slots.length > 0) {
      // Use master's custom slots
      const available: string[] = []
      slots.forEach(slot => {
        const times = generateTimesInRange(slot.start_time, slot.end_time, serviceDuration)
        available.push(...times)
      })
      setAvailableSlots([...new Set(available)])
    } else {
      // Default 9-20 schedule
      setAvailableSlots(generateTimeSlots(9, 20, 30))
    }
    setLoading(false)
  }

  function generateTimesInRange(startTime: string, endTime: string, durationMin: number): string[] {
    const times: string[] = []
    let [h, m] = startTime.split(':').map(Number)
    const [eh, em] = endTime.split(':').map(Number)
    const endMinutes = eh * 60 + em

    while (h * 60 + m + durationMin <= endMinutes) {
      times.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
      m += 30
      if (m >= 60) { h += 1; m -= 60 }
    }
    return times
  }

  function isBooked(time: string) {
    return bookedTimes.includes(time)
  }

  function calcEnd(start: string): string {
    const [h, m] = start.split(':').map(Number)
    const total = h * 60 + m + serviceDuration
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
  }

  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Назад
      </button>

      {/* Date picker */}
      <div className="mb-6 rounded-xl bg-white p-4 ring-1 ring-gray-100">
        <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
          <Calendar className="h-5 w-5 text-brand-600" />
          Выберите дату
        </h3>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {dates.map(date => {
            const dateStr = format(date, 'yyyy-MM-dd')
            const isSelected = selectedDate === dateStr
            const isPast = isBefore(startOfDay(date), startOfDay(new Date()))
            return (
              <button
                key={dateStr}
                disabled={isPast}
                onClick={() => setSelectedDate(dateStr)}
                className={`flex flex-shrink-0 flex-col items-center rounded-xl px-3 py-2 text-sm transition ${
                  isSelected ? 'bg-brand-600 text-white' :
                  isPast ? 'cursor-not-allowed text-gray-300' :
                  'bg-gray-50 text-gray-700 hover:bg-brand-50'
                }`}
              >
                <span className="text-xs">{format(date, 'EEE', { locale: ru })}</span>
                <span className="text-lg font-bold">{format(date, 'd')}</span>
                <span className="text-xs">{format(date, 'MMM', { locale: ru })}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Time picker */}
      {selectedDate && (
        <div className="mb-6 rounded-xl bg-white p-4 ring-1 ring-gray-100">
          <h3 className="mb-3 font-semibold text-gray-900">Выберите время</h3>
          {loading ? (
            <p className="text-sm text-gray-400">Загрузка...</p>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {availableSlots.map(time => {
                const busy = isBooked(time)
                const isSelected = selected?.date === selectedDate && selected?.start === time
                return (
                  <button
                    key={time}
                    disabled={busy}
                    onClick={() => onSelect({ date: selectedDate, start: time, end: calcEnd(time) })}
                    className={`rounded-lg py-2 text-sm font-medium transition ${
                      busy ? 'cursor-not-allowed bg-gray-100 text-gray-300 line-through' :
                      isSelected ? 'bg-brand-600 text-white' :
                      'bg-gray-50 text-gray-700 hover:bg-brand-50 hover:text-brand-700'
                    }`}
                  >
                    {time}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      <Button
        onClick={onNext}
        disabled={!selected}
        className="w-full"
        size="lg"
      >
        Продолжить → Оплата
      </Button>
    </div>
  )
}
