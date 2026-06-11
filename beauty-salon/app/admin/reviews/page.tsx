'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/Navbar'
import { Star, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminReviewsPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<any>(null)
  const [reviews, setReviews] = useState<any[]>([])

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(p)
    })
    fetchReviews()
  }, [])

  async function fetchReviews() {
    const { data } = await supabase.from('reviews').select('*, profiles(*), masters(*, profiles(*))').order('created_at', { ascending: false })
    setReviews(data || [])
  }

  async function toggleVisible(review: any) {
    await supabase.from('reviews').update({ is_visible: !review.is_visible }).eq('id', review.id)
    fetchReviews()
  }

  async function deleteReview(id: string) {
    if (!confirm('Удалить отзыв?')) return
    await supabase.from('reviews').delete().eq('id', id)
    fetchReviews(); toast.success('Удалено')
  }

  if (!profile) return <div className="flex min-h-screen items-center justify-center text-gray-400">Загрузка...</div>

  return (
    <>
      <Navbar profile={profile} />
      <main className="min-h-screen bg-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <div className="mb-6 flex items-center gap-4">
            <Link href="/admin" className="text-sm text-gray-500 hover:text-brand-600">← Назад</Link>
            <h1 className="text-2xl font-bold text-gray-900">Отзывы</h1>
          </div>
          <div className="space-y-4">
            {reviews.map(r => (
              <div key={r.id} className={`rounded-xl bg-white p-5 shadow-sm ring-1 ${r.is_visible ? 'ring-gray-100' : 'ring-red-100 bg-red-50/30'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className="flex">{[1,2,3,4,5].map(i => <Star key={i} className={`h-4 w-4 ${i <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}</div>
                      <span className="text-sm text-gray-500">{r.profiles?.full_name}</span>
                      <span className="text-xs text-gray-400">→ {r.masters?.profiles?.full_name}</span>
                    </div>
                    {r.comment && <p className="mt-2 text-sm text-gray-700">"{r.comment}"</p>}
                    <p className="mt-1 text-xs text-gray-400">{new Date(r.created_at).toLocaleDateString('ru-RU')}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleVisible(r)} className="rounded-lg px-3 py-1 text-xs font-medium hover:bg-gray-100 text-gray-500">
                      {r.is_visible ? 'Скрыть' : 'Показать'}
                    </button>
                    <button onClick={() => deleteReview(r.id)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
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
