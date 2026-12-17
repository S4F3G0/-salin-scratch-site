# Scratch.Учеба — учебный портал

Next.js 15 + TypeScript + Tailwind + Prisma + PostgreSQL + Supabase Storage.

## Самый быстрый бесплатный хостинг: Vercel + Supabase

### 1. Создайте Supabase-проект

1. Откройте https://supabase.com и создайте бесплатный проект.
2. В разделе **Project Settings → Database** скопируйте connection string (URI) — он понадобится для `DATABASE_URL`.
3. В разделе **Storage** создайте bucket `uploads` (private).
4. В разделе **Project Settings → API** скопируйте `service_role` key — он понадобится для `SUPABASE_SERVICE_ROLE_KEY`.

### 2. Заполните `.env`

Скопируйте `.env.example` в `.env` и вставьте значения из Supabase:

```env
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres"
AUTH_SECRET="длинная-случайная-строка"
SUPABASE_URL="https://[PROJECT-REF].supabase.co"
SUPABASE_SERVICE_ROLE_KEY="[SERVICE-ROLE-KEY]"
SUPABASE_BUCKET="uploads"
```

### 3. Подготовьте базу данных

```bash
cd site
npm install
npm run db:push
npm run db:seed
npm run content:import
```

`content:import` заполняет курс реальным содержимым из методических материалов (теория по темам, 25 практик, 10 лабораторных, контрольные вопросы, мини-тесты и итоговый тест). Скрипт идемпотентен — его можно запускать повторно.

### 4. Задеплойте на Vercel

Вариант A — через GitHub:

```bash
git init
git add .
git commit -m "init"
git remote add origin https://github.com/YOU/REPO.git
git push -u origin main
```

Затем в Vercel: **Add New → Project → Import** и добавьте те же переменные окружения, что в `.env`.

Вариант B — через Vercel CLI:

```bash
npm install -g vercel
vercel
```

При запросе env variables укажите те же значения.

### 5. Готово

Сайт будет доступен на `https://your-app.vercel.app`.

## Тестовые аккаунты после seed

| Роль | Email | Пароль |
|---|---|---|
| Администратор | admin@salin.local | admin123 |
| Преподаватель | teacher@salin.local | teacher123 |
| Учащийся | student@salin.local | student123 |

## Что реализовано

- Публичные страницы: главная, курс, темы, практика, контроль, справочник.
- Авторизация и регистрация учащихся.
- Админ-панель: главы, темы, блоки контента, практики, тесты/вопросы, пользователи, проверка сдач и оценки.
- Личный кабинет: история сдач, статусы, оценки, комментарии.
- Сдача практик файлами `.sb3`/изображениями/видео/PDF.
- Прохождение тестов с автооценкой вопросов с выбором ответа.
- Файлы хранятся в Supabase Storage, метаданные — в PostgreSQL.

## Локальная разработка

Если хотите запускать локально, используйте тот же Supabase `DATABASE_URL` — он работает и с локальной машины.

```bash
npm run dev
```

Если `SUPABASE_*` переменные не заполнены, файлы сохраняются локально в `site/uploads` (удобно для быстрой проверки без Storage).

## Структура

```text
site/
  prisma/          # схема БД и seed
  src/app/         # страницы и API
  src/components/  # UI-компоненты
  src/lib/         # prisma, auth, storage, server actions
  uploads/         # локальный fallback для файлов (не используется при настроенном Supabase)
```
