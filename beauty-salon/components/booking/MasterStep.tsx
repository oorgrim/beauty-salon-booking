import Image from 'next/image'
import type { Master } from '@/lib/types'
import { CheckCircle2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'

interface Props {
  masters: Master[]
  selected: Master | null
  onSelect: (m: Master) => void
  onBack: () => void
}

export function MasterStep({ masters, selected, onSelect, onBack }: Props) {
  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Назад
      </button>
      {masters.length === 0 && (
        <div className="rounded-xl bg-yellow-50 p-6 text-center text-sm text-yellow-700">
          Для выбранной услуги пока нет назначенных мастеров
        </div>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {masters.map(master => (
          <button
            key={master.id}
            onClick={() => onSelect(master)}
            className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
              selected?.id === master.id
                ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                : 'border-gray-200 bg-white hover:border-brand-300'
            }`}
          >
            <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-full bg-brand-100">
              {master.photo_url ? (
                <Image src={master.photo_url} alt="" width={56} height={56} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xl font-bold text-brand-400">
                  {master.profiles?.full_name?.[0] || 'М'}
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-900">{master.profiles?.full_name}</span>
                {selected?.id === master.id && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
              </div>
              {master.bio && <p className="mt-0.5 text-sm text-gray-500 line-clamp-2">{master.bio}</p>}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
