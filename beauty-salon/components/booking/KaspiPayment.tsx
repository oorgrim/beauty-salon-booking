'use client'
import { useState } from 'react'
import { ArrowLeft, Smartphone, CheckCircle, Copy } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { formatPrice, formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface Props {
  amount: number
  serviceName: string
  masterName: string
  date: string
  time: string
  onConfirm: () => Promise<void>
  onBack: () => void
}

export function KaspiPayment({ amount, serviceName, masterName, date, time, onConfirm, onBack }: Props) {
  const [loading, setLoading] = useState(false)
  const kaspiPhone = process.env.NEXT_PUBLIC_KASPI_PHONE || '+77000000000'
  const comment = `Предоплата: ${serviceName}`

  function copyPhone() {
    navigator.clipboard.writeText(kaspiPhone)
    toast.success('Номер скопирован')
  }

  async function handleConfirm() {
    setLoading(true)
    await onConfirm()
    setLoading(false)
  }

  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600">
        <ArrowLeft className="h-4 w-4" /> Назад
      </button>

      {/* Summary */}
      <div className="mb-4 rounded-xl bg-white p-5 ring-1 ring-gray-100">
        <h3 className="mb-3 font-semibold text-gray-900">Детали записи</h3>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Услуга</dt>
            <dd className="font-medium text-gray-900">{serviceName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Мастер</dt>
            <dd className="font-medium text-gray-900">{masterName}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Дата</dt>
            <dd className="font-medium text-gray-900">{formatDate(date)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Время</dt>
            <dd className="font-medium text-gray-900">{time.slice(0, 5)}</dd>
          </div>
          <hr className="my-2" />
          <div className="flex justify-between text-base">
            <dt className="font-semibold text-gray-900">Предоплата (30%)</dt>
            <dd className="font-bold text-brand-600">{formatPrice(amount)}</dd>
          </div>
        </dl>
      </div>

      {/* Kaspi instructions */}
      <div className="mb-6 rounded-xl bg-gradient-to-br from-red-50 to-orange-50 p-5 ring-1 ring-red-100">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500 text-white font-bold text-sm">K</div>
          <div>
            <p className="font-semibold text-gray-900">Оплата через Kaspi</p>
            <p className="text-sm text-gray-500">Переведите предоплату на номер ниже</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-lg bg-white p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Номер телефона</p>
            <div className="flex items-center justify-between">
              <span className="text-xl font-bold text-gray-900">{kaspiPhone}</span>
              <button onClick={copyPhone} className="flex items-center gap-1 rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600 hover:bg-gray-200">
                <Copy className="h-3.5 w-3.5" />
                Копировать
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-white p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Сумма</p>
            <p className="text-xl font-bold text-red-600">{formatPrice(amount)}</p>
          </div>

          <div className="rounded-lg bg-white p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Комментарий к переводу</p>
            <p className="font-medium text-gray-900">{comment}</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          <Smartphone className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>Откройте приложение Kaspi.kz → Переводы → Введите номер → Укажите сумму и комментарий → Отправить</span>
        </div>
      </div>

      {/* Confirm button */}
      <div className="rounded-xl bg-green-50 p-5 ring-1 ring-green-100">
        <div className="mb-3 flex items-start gap-2">
          <CheckCircle className="mt-0.5 h-5 w-5 text-green-600" />
          <div>
            <p className="font-semibold text-gray-900">Я оплатил(а) предоплату</p>
            <p className="text-sm text-gray-500">После нажатия кнопки запись будет подтверждена. Администратор проверит оплату.</p>
          </div>
        </div>
        <Button onClick={handleConfirm} loading={loading} className="w-full" size="lg" variant="primary">
          Подтвердить оплату
        </Button>
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        Если у вас возникли вопросы, свяжитесь с нами по телефону{' '}
        <a href={`tel:${process.env.NEXT_PUBLIC_SALON_PHONE}`} className="text-brand-600">
          {process.env.NEXT_PUBLIC_SALON_PHONE}
        </a>
      </p>
    </div>
  )
}
