import type { Service } from '@/lib/types'
import { formatPrice, formatDuration } from '@/lib/utils'
import { Clock, CheckCircle2 } from 'lucide-react'

interface Props {
  services: Service[]
  selected: Service | null
  onSelect: (s: Service) => void
}

const CATEGORIES = ['Волосы', 'Ногти', 'Брови и ресницы', 'Уход за лицом', 'Массаж', 'Другое']

export function ServiceStep({ services, selected, onSelect }: Props) {
  const grouped = CATEGORIES.reduce<Record<string, Service[]>>((acc, cat) => {
    const items = services.filter(s => s.category === cat)
    if (items.length) acc[cat] = items
    return acc
  }, {})
  const uncategorized = services.filter(s => !s.category || !CATEGORIES.includes(s.category))
  if (uncategorized.length) grouped['Другое'] = [...(grouped['Другое'] || []), ...uncategorized]

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([cat, items]) => (
        <div key={cat}>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">{cat}</h3>
          <div className="space-y-2">
            {items.map(service => (
              <button
                key={service.id}
                onClick={() => onSelect(service)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selected?.id === service.id
                    ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200'
                    : 'border-gray-200 bg-white hover:border-brand-300 hover:bg-brand-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{service.name}</span>
                      {selected?.id === service.id && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                    </div>
                    {service.description && (
                      <p className="mt-0.5 text-sm text-gray-500">{service.description}</p>
                    )}
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-sm font-bold text-brand-600">{formatPrice(service.price)}</span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDuration(service.duration)}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
