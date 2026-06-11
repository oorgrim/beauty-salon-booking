# Система онлайн-записи для салона красоты

Next.js 15 + Supabase + Tailwind CSS + Kaspi оплата

### 1. Клонируй и установи зависимости

```bash
git clone <repo>
cd beauty-salon
npm install
```

### 2. Создай проект в Supabase

1. Зайди на [supabase.com](https://supabase.com) → New project
2. Скопируй **Project URL** и **anon key** из Settings → API

### 3. Настрой переменные окружения

```bash
cp .env.example .env.local
```

Заполни `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
SUPABASE_SERVICE_ROLE_KEY=eyJxxx...   # из Settings → API → service_role

NEXT_PUBLIC_SALON_NAME= имя
NEXT_PUBLIC_SALON_PHONE= телефон
NEXT_PUBLIC_SALON_ADDRESS=улица
NEXT_PUBLIC_KASPI_PHONE= номер
```

### 4. создать схему базы данных

В Supabase → SQL Editor → вставь содержимое файла `supabase/schema.sql` → Run.

Опционально: запусти `supabase/seed.sql` для тестовых данных.

### 5. запустить локально

```bash
npm run dev
```

Открой [http://localhost:3000](http://localhost:3000)

---

## 🧑‍💻 создание первого администратора

1. Зарегистрируйся на сайте обычным способом
2. Зайди в Supabase → Table Editor → profiles
3. Найди свою запись → измени `role` на `admin`
4. Обнови страницу — теперь у тебя есть доступ к `/admin`

## 👩‍💼 добавление мастеров

Через Admin-панель (`/admin/masters`) → кнопка "Добавить мастера" создаёт пользователя и мастера автоматически.

---

## 📂 структура проекта

```
beauty-salon/
├── app/
│   ├── page.tsx                  # Главная страница (landing)
│   ├── auth/login/               # Вход
│   ├── auth/register/            # Рега
│   ├── booking/                  # Онлайн-запись (wizard)
│   ├── client/                   # Личный кабинет клиента
│   │   ├── dashboard/
│   │   ├── bookings/
│   │   └── profile/
│   ├── master/                   # Кабинет мастера
│   │   ├── dashboard/
│   │   ├── schedule/
│   │   ├── bookings/
│   │   ├── portfolio/
│   │   └── profile/
│   ├── admin/                    # Панель администратора
│   │   ├── page.tsx              # Дашборд
│   │   ├── masters/
│   │   ├── services/
│   │   ├── bookings/
│   │   └── reviews/
│   └── api/admin/create-master/  # API для создания мастеров
├── components/
│   ├── ui/                       # Button, Input, Modal, Badge
│   ├── booking/                  # Wizard шаги (Service, Master, DateTime, Kaspi)
│   ├── Navbar.tsx
│   ├── CancelBookingButton.tsx
│   └── ReviewButton.tsx
├── lib/
│   ├── supabase/client.ts        # Browser Supabase client
│   ├── supabase/server.ts        # Server Supabase client
│   ├── types.ts                  # TypeScript типы
│   └── utils.ts                  # Форматирование, утилиты
├── supabase/
│   ├── schema.sql                # SQL схема БД
│   └── seed.sql                  # Тестовые данные
└── middleware.ts                 # Auth middleware (защита роутов)
```

---

## 💳 Оплата через Kaspi

Клиент видит инструкцию:

1. Перевести 30% предоплаты на указанный номер Kaspi
2. Нажать "Я оплатил" → запись становится "confirmed"

Администратор вручную!!! проверяет платёж в приложении Kaspi.

> **Для автоматической проверки** можно подключить Kaspi QR API — обратитесь в Kaspi для бизнеса: [kaspi.kz/business](https://kaspi.kz/business)

---

## 🌐 Деплой на Vercel

```bash
npm install -g vercel
vercel --prod
```

Добавь все переменные из `.env.local` в настройки проекта на Vercel → Settings → Environment Variables.

---

## 🛠 Основные технологии

| Компонент        | Технология                 |
| ---------------- | -------------------------- |
| Frontend         | Next.js 15 (App Router)    |
| Стили            | Tailwind CSS               |
| База данных      | Supabase (PostgreSQL)      |
| Аутентификация   | Supabase Auth              |
| Хранилище файлов | Supabase Storage           |
| Хостинг          | Vercel                     |
| Оплата           | Kaspi (ручная верификация) |

---

## ✅ Функционал MVP

- ✅ Главная страница с секциями (услуги, мастера, отзывы, контакты)
- ✅ Регистрация/вход клиентов
- ✅ Онлайн-запись: выбор услуги → мастера → даты/времени → Kaspi оплата
- ✅ Личный кабинет клиента (записи, история, профиль, отзывы)
- ✅ Кабинет мастера (расписание, слоты, записи, портфолио, профиль)
- ✅ Админ-панель (мастера CRUD, услуги CRUD, записи, отзывы, статистика)
- ✅ Система статусов записей (pending → confirmed → completed)
- ✅ Защита от двойного бронирования
- ✅ Row Level Security в Supabase
- ✅ Mobile-first дизайн
