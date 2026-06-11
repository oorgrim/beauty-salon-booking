'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Star } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import toast from 'react-hot-toast'

interface Props { bookingId: string; masterId: string; clientId: string }

export function ReviewButton({ bookingId, masterId, clientId }: Props) {
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function submit() {
    setLoading(true)
    const { error } = await supabase.from('reviews').insert({ booking_id: bookingId, client_id: clientId, master_id: masterId, rating, comment })
    if (error) toast.error(error.message.includes('unique') ? 'Отзыв уже оставлен' : 'Ошибка')
    else { toast.success('Спасибо за отзыв!'); setOpen(false); router.refresh() }
    setLoading(false)
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Отзыв</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Оставить отзыв">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Оценка</p>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => (
                <button key={i} onClick={() => setRating(i)}>
                  <Star className={`h-8 w-8 transition ${i <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                </button>
              ))}
            </div>
          </div>
          <Textarea label="Комментарий" value={comment} onChange={e => setComment(e.target.value)} rows={4} placeholder="Расскажите о вашем опыте..." />
          <Button onClick={submit} loading={loading} className="w-full">Отправить</Button>
        </div>
      </Modal>
    </>
  )
}
