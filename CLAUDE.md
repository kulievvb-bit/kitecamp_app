# CLAUDE.md — Контекст проекта KiteCamp

## О проекте

Приложение для честного учёта финансов между двумя бизнес-партнёрами — **Владимиром** и **Иваном**. Совместный бизнес состоит из двух направлений: **Кайт-школа** и **Гостиница**.

Приложение решает задачу справедливого разделения доходов и расходов: каждый партнёр получает долю пропорционально клиентам, которых он привлёк в каждое направление.

---

## Стек технологий

| Слой | Технология |
|------|-----------|
| UI-фреймворк | React 19 + TypeScript 5.8 |
| Сборщик | Vite 6 |
| Стили | Tailwind CSS 4 (через `@tailwindcss/vite`) |
| Анимации | Motion 12 |
| Иконки | Lucide React |
| Хранилище | `localStorage` (ключ: `partner_model_data_react`) |
| AI (интеграция) | `@google/genai` (Gemini API) — подключён, но не используется в основном коде |
| Язык интерфейса | Русский |

Бэкенда нет. Всё приложение — клиентский SPA без сервера. `express` и `dotenv` в зависимостях, но не используются во фронтенде.

---

## Архитектура

```
App (StoreProvider)
└── AppContent
    ├── <aside> Sidebar — навигация между вкладками
    └── <main>
        ├── Header — кнопки: Демо, Экспорт JSON, Экспорт CSV, Импорт, Тема
        └── Content — активная вкладка
```

**Паттерн состояния:** Context API + useState. Единый `StoreContext` хранит весь AppState, автоматически синхронизируется с localStorage при каждом изменении.

**Бизнес-логика полностью изолирована** в `src/utils/calculations.ts`. Компоненты только читают данные через `useStore()` и передают результаты `calculatePartnerModel()` в UI.

---

## Структура папок

```
/
├── index.html                  # HTML-точка входа (lang="ru")
├── vite.config.ts              # Конфиг Vite: React + Tailwind, порт 3000, алиас @/
├── tsconfig.json               # ES2022, JSX react-jsx, path alias @/
├── package.json
├── .env.example                # GEMINI_API_KEY, APP_URL
└── src/
    ├── main.tsx                # Точка входа React (ReactDOM.createRoot)
    ├── App.tsx                 # Корень: StoreProvider → AppContent с сайдбаром и роутингом вкладок
    ├── index.css               # Tailwind + CSS-переменные (светлая/тёмная тема)
    ├── types.ts                # TypeScript интерфейсы: Client, Work, Expense, Settlement, AppState
    ├── store/
    │   └── StoreContext.tsx    # Context + CRUD для всех сущностей + loadDemo()
    ├── utils/
    │   ├── calculations.ts     # calculatePartnerModel() — вся финансовая математика
    │   └── formatters.ts       # formatMoney(), formatDate(), parseDate()
    └── components/
        └── Tabs/
            ├── Overview.tsx    # Дашборд (только чтение, вызывает calculatePartnerModel)
            ├── Clients.tsx     # CRUD клиентов + их выручка по категориям
            ├── Work.tsx        # CRUD работы (сотрудники/партнёры) + начисления
            ├── Expenses.tsx    # CRUD расходов с разбивкой по проектам
            ├── Settlements.tsx # CRUD взаиморасчётов
            └── StaticTabs.tsx  # Статичные страницы: Логика модели, Правила
```

---

## Типы данных (src/types.ts)

### Client
```typescript
{
  id: string           // UUID (Math.random().toString(36))
  date: string         // YYYY-MM-DD
  month: string        // Название месяца по-русски ("Июнь")
  owner: string        // "Владимир" | "Иван" | "Общий 50/50"
  name: string         // Имя клиента
  channel: string      // Канал привлечения: "Сайт" | "Сеть" | "Сарафан"
  hotel: number        // Выручка: Проживание
  camp: number         // Выручка: Кайт-кемп
  indiv: number        // Выручка: Индивидуальные уроки
  group: number        // Выручка: Групповые уроки
  rental: number       // Выручка: Прокат снаряжения
  equip: number        // Выручка: Продажа снаряжения
  total: number        // Сумма всех категорий
  comment?: string
}
```

### Work
```typescript
{
  id: string
  date: string         // YYYY-MM-DD
  person: string       // "Владимир" | "Иван" | имя сотрудника
  hiredName?: string   // Имя наёмного сотрудника (если person = "Наёмный")
  role: string         // Роль: "Инструктор" | "Админ" и т.д.
  project: string      // "Кайт школа" | "Гостиница" | "Общее"
  qty: number          // Устаревшее поле (обратная совместимость)
  rate: number         // Устаревшее поле (обратная совместимость)
  days?: number        // Дни работы
  dayRate?: number     // Ставка в день
  hours?: number       // Часы работы
  hourRate?: number    // Ставка в час
  total: number        // Итого начислено
  comment?: string
}
```

### Expense
```typescript
{
  id: string
  date: string         // YYYY-MM-DD
  cat: string          // Категория: "Аренда" | "Яндекс Директ" | ...
  project: string      // "Гостиница" | "Кайт школа" | "Общее"
  charge: string       // Кто несёт расход: "Общий проект" | "Владимир" | "Иван"
  effect: string       // "Учитывать в проекте" | "Только аналитика"
  amount: number
  comment?: string
}
```

### Settlement
```typescript
{
  id: string
  date: string         // YYYY-MM-DD
  partner: string      // "Владимир" | "Иван"
  type: string         // Тип операции: "Взнос в общую кассу" | ...
  amount: number
  note: string         // Описание
}
```

---

## Бизнес-логика (src/utils/calculations.ts)

Функция `calculatePartnerModel(data: AppState)` — центральный алгоритм. Вызывается в Overview при рендеринге. Логика в 6 шагов:

### Шаг 1. Валовая выручка по проектам
- `hotel` — только поле `client.hotel`
- `kite` — сумма полей `camp + indiv + group + rental + equip`
- `owner === "Общий 50/50"` → выручка делится пополам между партнёрами

### Шаг 2. Доля участия каждого партнёра
```
hotelShareV = hotelGrossV / hotelTotal   // доля Владимира в Гостинице
kiteShareV  = kiteGrossV  / kiteTotal    // доля Владимира в Кайт-школе
overallShareV = (hotelGrossV + kiteGrossV) / totalGross  // общая доля
```

### Шаг 3. Расходы
- `effect === "Учитывать в проекте"` + `charge === "Общий проект"` → добавляется к `expHotel / expKite / expGeneral`
- `charge === "Владимир"` → личный расход Владимира (`expPersonalV`)
- `effect === "Только аналитика"` → не влияет на итог, только для справки (`analyticV/I`)

### Шаг 4. Оплата труда
- Распределяется по проектам (`workHotel`, `workKite`, `workGeneral`)
- Суммируется по партнёрам (`workV`, `workI`) — только когда `person === "Владимир"/"Иван"`

### Шаг 5. Нагрузка на партнёра (пропорционально доле)
```
burdenHotelV  = (expHotel  + workHotel)  * hotelShareV
burdenKiteV   = (expKite   + workKite)   * kiteShareV
burdenGeneralV = (expGeneral + workGeneral) * overallShareV
totalBurdenV  = burdenHotelV + burdenKiteV + burdenGeneralV
```

### Шаг 6. Итоговый результат ("Ориентир итога")
```
resultV = (hotelGrossV + kiteGrossV) - totalBurdenV - expPersonalV + workV
resultI = (hotelGrossI + kiteGrossI) - totalBurdenI - expPersonalI + workI
```

---

## Управление состоянием (src/store/StoreContext.tsx)

```typescript
useStore() → {
  data: AppState
  setData: Dispatch<SetStateAction<AppState>>
  saveClient(client)     // upsert по id
  deleteClient(id)       // confirm() → filter
  saveWork(work)
  deleteWork(id)
  saveExpense(expense)
  deleteExpense(id)
  saveSettlement(settlement)
  deleteSettlement(id)
  loadDemo()             // загрузить демо-данные
}
```

Все `save*` функции работают как upsert: если `id` найден — обновляют, иначе — добавляют.

---

## Утилиты (src/utils/formatters.ts)

```typescript
formatMoney(amount: number): string   // 12345 → "12 345 ₽" (ru-RU, округление)
formatDate(dateStr: string): string   // "2026-06-15" → "15.06.2026"
parseDate(dateStr: string): string    // "15.06.2026" → "2026-06-15"
```

---

## Навигация (вкладки App.tsx)

| Ключ | Заголовок | Компонент |
|------|-----------|-----------|
| `overview` | Обзор и Дашборд | `<Overview />` |
| `logic` | Логика модели | `<Logic />` |
| `clients` | Клиенты и Вал | `<Clients />` |
| `work` | Работа команды | `<WorkTab />` |
| `expenses` | Расходы | `<Expenses />` |
| `settlements` | Компенсации и Доли | `<Settlements />` |
| `rules` | Правила (README) | `<Rules />` |

---

## Стилизация (src/index.css)

CSS-переменные в `:root` и `.dark`. Основные токены:

```css
--primary: #2563eb       /* синий */
--radius: 12px
--font: 'Inter', sans-serif
```

Цвета партнёров:
- **Владимир** → синий (`#3b82f6`)
- **Иван** → зелёный (`#10b981`)
- **Общий** → серый (`#64748b`)

Тема переключается через `document.body.classList.toggle('dark')`, сохраняется в `localStorage` (ключ `'theme'`).

---

## Команды разработки

```bash
npm install       # установить зависимости
npm run dev       # дев-сервер на порту 3000 (0.0.0.0)
npm run build     # production сборка
npm run lint      # TypeScript проверка (tsc --noEmit)
npm run clean     # удалить dist/
```

Переменная окружения: `GEMINI_API_KEY` в `.env.local` (нужна для AI-интеграции).

---

## Соглашения по коду

### Именование
- Компоненты — PascalCase: `Overview`, `WorkTab`, `StoreProvider`
- Утилиты и хуки — camelCase: `calculatePartnerModel`, `useStore`, `formatMoney`
- CSS-классы — kebab-case: `nav-item`, `sidebar-header`, `nav-group`
- ID генерируются через `Math.random().toString(36).substr(2, 9)` (нет внешних зависимостей)

### Файлы
- Один компонент / один файл
- Компоненты-вкладки живут только в `src/components/Tabs/`
- Никакой бизнес-логики в компонентах — только отображение и CRUD через `useStore()`
- Все расчёты только в `calculations.ts`

### TypeScript
- Строгий режим отключён (`"strict": false` в tsconfig), но типы обязательны для всех публичных интерфейсов
- Все сущности типизированы через интерфейсы в `types.ts`

### Форматирование данных
- Даты хранятся как `YYYY-MM-DD` (ISO), отображаются как `DD.MM.YYYY`
- Деньги всегда в рублях (целые числа), отображаются через `formatMoney()`
- Русские строки для `owner`, `project`, `charge`, `effect` — строго фиксированный набор значений (не enum, но де-факто)

### Допустимые значения полей

| Поле | Допустимые значения |
|------|-------------------|
| `Client.owner` | `"Владимир"`, `"Иван"`, `"Общий 50/50"` |
| `Work.project` | `"Кайт школа"`, `"Гостиница"`, `"Общее"` |
| `Expense.project` | `"Кайт школа"`, `"Гостиница"`, `"Общее"` |
| `Expense.charge` | `"Общий проект"`, `"Владимир"`, `"Иван"` |
| `Expense.effect` | `"Учитывать в проекте"`, `"Только аналитика"` |
| `Client.channel` | `"Сайт"`, `"Сеть"`, `"Сарафан"` |

---

## Хранение данных

Вся база данных — один объект `AppState` в `localStorage['partner_model_data_react']`. Данные загружаются при старте приложения, сохраняются автоматически при каждом изменении через `useEffect`.

Экспорт/Импорт через JSON-файл (`partner_model_2026.json`). Экспорт Гостиницы в CSV (`hotel_revenue.csv`) с BOM для совместимости с Excel.

---

## Важные особенности и ограничения

1. **Нет сервера** — все данные только в браузере. При очистке localStorage данные теряются → всегда делать JSON-экспорт.
2. **Нет авторизации** — приложение предназначено для локального использования двумя партнёрами.
3. **Нет роутера** — навигация реализована через `activeTab` в useState, не через URL.
4. **Work.qty/rate** — устаревшие поля, оставлены для обратной совместимости с демо-данными. Новые записи используют `days/dayRate` или `hours/hourRate`.
5. **`@google/genai`** — подключён в зависимости, но AI-функциональность не реализована в текущем коде.
6. **`express`** — в зависимостях, но не используется во фронтенде.
