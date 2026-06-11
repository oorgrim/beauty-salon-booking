'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import toast from 'react-hot-toast'

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function cancel() {
    if (!confirm('Отменить запись?')) return
    setLoading(true)
    const { error } = await supabase.from('bookings').update({ status: 'cancelled' }).eq('id', bookingId)
    if (error) toast.error('Ошибка')
    else { toast.success('Запись отменена'); router.refresh() }
    setLoading(false)
  }

  return <Button variant="danger" size="sm" loading={loading} onClick={cancel}>Отменить</Button>
}
