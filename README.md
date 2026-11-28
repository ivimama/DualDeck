# 🎧 DualDeck – миксер за две YouTube песни

Курсова работа по **Уеб дизайн**: пускаш **две песни от YouTube едновременно**, смесваш ги с **кросфейдър** като истински DJ и запазваш миксовете в собствена база данни.

**Изненадата:** приложението знае кои песни звучат добре заедно. Всяка песен има **темпо (BPM)** и **музикален ключ по колелото на Camelot**, точно както при DJ-ите. Сървърът изчислява „хармоничен резултат“ 0–100 за всяка двойка песни. Има и **Mashup рулетка**, която върти колелото и избира случайна, но добре звучаща двойка от библиотеката ти.

| | |
|---|---|
| **Фронтенд** | React 19 + Vite 8 + TypeScript, React Router 8, TanStack React Query 5, Axios, Material UI 9, Tailwind CSS 4 |
| **Бекенд** | Node.js + Express 5 (JavaScript), PostgreSQL (`pg`) |
| **YouTube** | IFrame Player API (пускане), oEmbed (автоматично попълване), Data API v3 (търсене, по желание) |

---

## Съдържание

1. [Какво трябва да имаш инсталирано](#1-какво-трябва-да-имаш-инсталирано)
2. [Структура на проекта](#2-структура-на-проекта)
3. [Пускане стъпка по стъпка](#3-пускане-стъпка-по-стъпка)
4. [Базата данни – подробно](#4-базата-данни--подробно)
5. [YouTube – как работи и как да вземеш API ключ](#5-youtube--как-работи-и-как-да-вземеш-api-ключ)
6. [Как да сглобиш проекта от нулата](#6-как-да-сглобиш-проекта-от-нулата)
7. [Къде какво стои (карта на файловете)](#7-къде-какво-стои-карта-на-файловете)
8. [Как са покрити изискванията](#8-как-са-покрити-изискванията)
9. [API адреси](#9-api-адреси)
10. [Чести грешки и решения](#10-чести-грешки-и-решения)
11. [Вероятни въпроси на защитата](#11-вероятни-въпроси-на-защитата)
12. [Git (ако сте двама или повече)](#12-git-ако-сте-двама-или-повече)

---

## 1. Какво трябва да имаш инсталирано

| Програма | Версия | Как да проверя |
|---|---|---|
| **Node.js** | **24 LTS** (минимум 22.22) | `node -v` |
| **npm** | идва с Node.js | `npm -v` |
| **PostgreSQL** | 14 или по-нова (вече я имаш) | `psql --version` (ако не е в PATH, виж [т. 10](#10-чести-грешки-и-решения)) |
| **Git** | всяка | `git --version` |
| **VS Code** | всяка | – |

> ⚠️ **Node.js трябва да е поне 22.22.** React Router 8 и Vite 8 не работят на по-стари версии. Изтегли **LTS** версията от <https://nodejs.org>. Ако `node -v` показва `v20...` или `v18...`, обнови.

**PostgreSQL:** трябва да помниш **паролата на потребителя `postgres`**, която въведе при инсталацията. Провери, че услугата върви:
- **Windows:** `Win + R` → `services.msc` → намери `postgresql-x64-<версия>` → Status трябва да е **Running**. Ако не е: десен бутон → **Start**.
- **macOS (Homebrew):** `brew services list`
- **Linux:** `sudo systemctl status postgresql`

**VS Code разширения** (по желание, проектът ги предлага сам при отваряне): *Tailwind CSS IntelliSense*, *Prettier*.

---

## 2. Структура на проекта

```
dualdeck/
├── README.md                    ← този файл
├── .gitignore
│
├── server/                      ← БЕКЕНД (Express + PostgreSQL, JavaScript)
│   ├── package.json             ← зависимости и npm скриптове (dev, db:create, db:setup ...)
│   ├── .env.example             ← шаблон за настройките → копира се като .env
│   ├── db/
│   │   ├── schema.sql           ← CREATE TABLE за tracks и mixes
│   │   └── seed.sql             ← 20 примерни песни + 3 микса
│   ├── scripts/
│   │   ├── db-create.js         ← създава базата "dualdeck"
│   │   ├── db-setup.js          ← пуска schema.sql + seed.sql
│   │   └── db-errors.js         ← превежда грешките на PostgreSQL на български
│   └── src/
│       ├── index.js             ← стартира сървъра
│       ├── app.js               ← Express: middleware + routes
│       ├── config/              ← env.js (чете .env), db.js (връзка с PostgreSQL)
│       ├── routes/              ← URL → функция от controller
│       ├── controllers/         ← чете заявката, вика service, връща JSON
│       ├── services/            ← ЕДИНСТВЕНОТО място със SQL заявки
│       ├── validators/          ← проверка на входните данни
│       ├── middleware/          ← 404 и централизирана обработка на грешки
│       └── utils/               ← Camelot логика, YouTube помощници, HttpError
│
└── client/                      ← ФРОНТЕНД (React + Vite + TypeScript)
    ├── package.json
    ├── vite.config.ts           ← Tailwind плъгин + прокси /api → localhost:4000
    ├── index.html
    └── src/
        ├── main.tsx             ← входна точка
        ├── App.tsx              ← всички providers (MUI, React Query, Router, известия)
        ├── index.css            ← Tailwind + собствени цветове/шрифтове
        ├── api/                 ← Axios инстанция, QueryClient, ключове за кеша, грешки
        ├── hooks/               ← ВСИЧКИ заявки (React Query + Axios)
        │   ├── tracks/          ← useGetTracks, useGetTrack, useCreateTrack, useUpdateTrack,
        │   │                       useDeleteTrack, useToggleFavorite, useGetTrackMatches, useGetTrackMixes
        │   ├── mixes/           ← useGetMixes, useGetMix, useCreateMix, useUpdateMix,
        │   │                       useDeleteMix, useRegisterMixPlay
        │   ├── match/           ← useGetRandomMatch, useCompareTracks
        │   ├── stats/           ← useGetStats
        │   ├── youtube/         ← useYouTubeOEmbed, useYouTubeSearch, useYouTubeIframeApi
        │   └── common/          ← useDebounce, useNotify
        ├── pages/               ← 7 страници (по една на маршрут)
        ├── components/          ← преизползваеми компоненти, по папки:
        │   ├── layout/          ← Navbar, Footer, Layout, Logo
        │   ├── common/          ← LoadingState, ErrorState, EmptyState, ConfirmDialog, PageHeader
        │   ├── tracks/          ← таблица, карти, филтри, групиран изглед, форма
        │   ├── mixer/           ← YouTubeDeck, DeckPanel, Crossfader, MasterControls ...
        │   ├── mixes/           ← MixCard, MixFilters
        │   ├── match/           ← CamelotWheel, ScoreGauge, MatchResult ...
        │   ├── stats/           ← StatCard, DistributionBars
        │   └── youtube/         ← YouTubeSearchPanel
        ├── router/              ← AppRoutes.tsx (маршрути), paths.ts (адреси)
        ├── context/             ← известия (Snackbar)
        ├── theme/               ← MUI тема
        ├── types/               ← TypeScript типове (Track, Mix ...)
        └── utils/               ← форматиране, групиране, Camelot, кросфейдър
```

---

## 3. Пускане стъпка по стъпка

Ще ти трябват **два терминала**: един за бекенда и един за фронтенда. Във VS Code: **Terminal → New Terminal**, после бутона **+** за втори.

### 3.1. Разархивирай проекта

Разархивирай `dualdeck.zip`, например в `C:\Projects\dualdeck` или `~/Projects/dualdeck`. Отвори **папката `dualdeck`** във VS Code (**File → Open Folder**).

### 3.2. Бекенд + база данни (Терминал 1)

```bash
cd server
npm install
```

Създай файла `.env` от шаблона:

| Терминал | Команда |
|---|---|
| Windows **CMD** | `copy .env.example .env` |
| Windows **PowerShell** (по подразбиране във VS Code) | `Copy-Item .env.example .env` |
| macOS / Linux | `cp .env.example .env` |

Отвори **`server/.env`** и смени **само паролата**:

```env
DB_PASSWORD=паролата_ти_за_postgres
```

> Останалите стойности са готови: `DB_USER=postgres`, `DB_NAME=dualdeck`, `DB_PORT=5432`, `PORT=4000`.

Създай базата и таблиците с примерните данни:

```bash
npm run db:create
npm run db:setup
```

Трябва да видиш:

```
✔ Създадена е база "dualdeck".
...
✔ Таблиците са създадени (schema.sql)
✔ Примерни данни: 20 песни, 3 микса (seed.sql)
```

Стартирай сървъра:

```bash
npm run dev
```

```
🎧 DualDeck API слуша на http://localhost:4000/api
✔ Свързан с PostgreSQL база "dualdeck"
```

**Проверка:** отвори <http://localhost:4000/api/health> в браузъра. Трябва да видиш `{"status":"ok","database":"connected",...}`. На <http://localhost:4000/api/tracks> ще видиш песните като JSON.

> Остави този терминал отворен, защото сървърът работи в него. `npm run dev` рестартира сървъра сам при промяна в кода. **Промяна в `.env` изисква ръчен рестарт** (`Ctrl + C` и пак `npm run dev`).

### 3.3. Фронтенд (Терминал 2)

```bash
cd client
npm install
npm run dev
```

```
  VITE v8.x  ready in 300 ms
  ➜  Local:   http://localhost:5173/
```

Отвори **<http://localhost:5173>** 🎉

> `client/.env` **не е нужен**. Фронтендът праща заявките към `/api`, а Vite ги препраща към `http://localhost:4000` (виж `client/vite.config.ts`).

### 3.4. Бърза проверка, че всичко работи

1. **Начало:** виждаш статистика (20 песни, 3 микса).
2. **Миксове** → „Funk в 11A“ → **Отвори в миксера** → **Пусни двете** → двете видеа свирят едновременно. Мести кросфейдъра.
3. **Рулетка** → **Завърти рулетката**.
4. Отиди на <http://localhost:5173/nqma-takava> → 404 страница.

---

## 4. Базата данни – подробно

### 4.1. Таблици

```
tracks                                   mixes
──────────────────────────────           ───────────────────────────────────────
id           SERIAL PK            ◄──┐   id            SERIAL PK
title        VARCHAR(200)            ├── track_a_id    INTEGER FK → tracks(id) ON DELETE CASCADE
artist       VARCHAR(200)            └── track_b_id    INTEGER FK → tracks(id) ON DELETE CASCADE
youtube_id   VARCHAR(20) UNIQUE          name          VARCHAR(120)
genre        VARCHAR(30)                 description   TEXT
mood         VARCHAR(30)                 crossfader    0–100
bpm          40–250                      volume_a/b    0–100
camelot_key  '1A'…'12B' (CHECK regex)    start_a/b     секунда, от която започва декът
energy       1–10                        rating        1–5 (може NULL)
is_favorite  BOOLEAN                     play_count    INTEGER
created_at / updated_at                  created_at / updated_at
```

- `ON DELETE CASCADE`: при изтриване на песен се изтриват и миксовете с нея.
- `UNIQUE (youtube_id)`: една песен не може да се добави два пъти. Сървърът връща **409** с разбираемо съобщение.
- `CHECK` ограниченията пазят данните валидни дори ако някой прати заявка в обход на фронтенда.

### 4.2. Вариант А (препоръчан): с npm скриптовете

От папка `server/`:

| Команда | Какво прави |
|---|---|
| `npm run db:create` | Създава базата `dualdeck`, ако я няма. Свързва се към служебната база `postgres`. |
| `npm run db:setup` | Създава таблиците (`schema.sql`) и добавя примерните данни (`seed.sql`). **Не трие нищо** и може да се пуска многократно. |
| `npm run db:reset` | ⚠️ **Изтрива** таблиците и ги създава наново с примерните данни. Полезно преди защитата. |

### 4.3. Вариант Б: ръчно с `psql`

Ако `psql` не е в PATH (Windows), ползвай пълния път. Смени `17` с твоята версия:

```bat
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
```

В `psql` (пита за паролата на postgres):

```sql
CREATE DATABASE dualdeck;
\c dualdeck
\i 'C:/Projects/dualdeck/server/db/schema.sql'
\i 'C:/Projects/dualdeck/server/db/seed.sql'
SELECT COUNT(*) FROM tracks;   -- трябва да е 20
\q
```

> В `\i` пътят е с **прави наклонени черти `/`**, дори на Windows.

Или направо от терминала, от папка `server/`:

```bash
psql -U postgres -c "CREATE DATABASE dualdeck;"
psql -U postgres -d dualdeck -f db/schema.sql
psql -U postgres -d dualdeck -f db/seed.sql
```

### 4.4. Вариант В: с pgAdmin (графично)

1. pgAdmin → **Servers → PostgreSQL → Databases** → десен бутон → **Create → Database…** → Name: `dualdeck` → **Save**.
2. Десен бутон върху `dualdeck` → **Query Tool**.
3. Иконата **📂 Open File** → избери `server/db/schema.sql` → **▶ Execute (F5)**.
4. Същото за `server/db/seed.sql`.

### 4.5. (По желание) Отделен потребител вместо `postgres`

По-„професионално“ е приложението да няма администраторски права:

```sql
CREATE USER dualdeck_user WITH PASSWORD 'силна_парола';
CREATE DATABASE dualdeck OWNER dualdeck_user;
```

После в `server/.env`: `DB_USER=dualdeck_user` и `DB_PASSWORD=силна_парола`, след това `npm run db:setup`.
(Ако базата вече е създадена от `postgres`: `ALTER DATABASE dualdeck OWNER TO dualdeck_user;`, после `npm run db:reset` с новия потребител.)

---

## 5. YouTube – как работи и как да вземеш API ключ

Проектът ползва **три** неща от YouTube. Само третото иска ключ.

| Какво | Ключ? | За какво | Къде в кода |
|---|---|---|---|
| **IFrame Player API** | ❌ не | Пускане, пауза, превъртане и сила на звука на видеата. **Два плейъра = две песни едновременно.** | `client/src/components/mixer/YouTubeDeck.tsx`, `hooks/youtube/useYouTubeIframeApi.ts` |
| **oEmbed** | ❌ не | Поставяш линк, сървърът взима заглавието и канала и попълва формата | `server/src/services/youtube.service.js` → `getOEmbed` |
| **Data API v3 – search** | ✅ да | Търсене на песни в YouTube директно от формата (бутонът 🔍) | `server/src/services/youtube.service.js` → `searchVideos` |

### Как се пускат две песни едновременно

1. `useYouTubeIframeApi()` зарежда скрипта `https://www.youtube.com/iframe_api` **веднъж** за цялото приложение.
2. Всеки `<YouTubeDeck>` създава свой `new YT.Player(...)` в празен `<div>`.
3. `MixerPage` държи два `ref`-а (`playerA`, `playerB`). Бутонът **„Пусни двете“** вика `playerA.current.play()` и `playerB.current.play()`.
4. Кросфейдърът изчислява сила на звука за всеки дек (`utils/crossfader.ts`), а `YouTubeDeck` я подава на `player.setVolume()`.

### Как да вземеш YouTube API ключ (по желание, за търсенето)

1. Отвори <https://console.cloud.google.com> и влез с Google акаунт.
2. Горе: **Select a project → New Project** → име `dualdeck` → **Create**.
3. Меню ☰ → **APIs & Services → Library** → потърси **YouTube Data API v3** → **Enable**.
4. **APIs & Services → Credentials → + Create credentials → API key**. Копирай ключа.
5. (Препоръчително) **Edit API key → API restrictions → Restrict key** → избери *YouTube Data API v3* → **Save**.
6. Сложи го в **`server/.env`**:
   ```env
   YOUTUBE_API_KEY=AIzaSy...твоят_ключ
   ```
7. **Рестартирай сървъра** (`Ctrl + C`, после `npm run dev`).

> Ключът стои **само на сървъра**, затова браузърът никога не го вижда. Безплатната квота е 10 000 единици на ден, а едно търсене струва 100, т.е. около **100 търсения на ден**. Без ключ всичко останало работи, а търсенето показва съобщение как да се включи.

---

## 6. Как да сглобиш проекта от нулата

Този раздел е за случая, в който искаш да направиш проекта сам, стъпка по стъпка, и да копираш файловете от архива един по един.

### 6.1. Бекенд

```bash
mkdir dualdeck
cd dualdeck
mkdir server
cd server
npm init -y
npm install express cors dotenv morgan pg
```

В `server/package.json` добави `"type": "module"` (за `import`/`export`) и скриптовете:

```json
{
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js",
    "db:create": "node scripts/db-create.js",
    "db:setup": "node scripts/db-setup.js",
    "db:reset": "node scripts/db-setup.js --reset"
  }
}
```

Създай папките:

```bash
# PowerShell
mkdir db, scripts, src, src/config, src/routes, src/controllers, src/services, src/validators, src/middleware, src/utils
# macOS / Linux
mkdir -p db scripts src/{config,routes,controllers,services,validators,middleware,utils}
```

Копирай файловете в съответните папки по [картата в т. 7](#7-къде-какво-стои-карта-на-файловете).

**Какво прави всеки пакет:**

| Пакет | За какво |
|---|---|
| `express` | Уеб сървърът (routes, middleware). Версия 5 сама хваща грешките от `async` функции. |
| `pg` | Драйвер за PostgreSQL |
| `cors` | Позволява заявки от друг адрес (фронтенда) |
| `dotenv` | Чете `.env` файла в `process.env` |
| `morgan` | Логва всяка заявка в терминала (`GET /api/tracks 200 4 ms`) |

### 6.2. Фронтенд

От папка `dualdeck/`:

```bash
npm create vite@latest client -- --template react-ts
```

> Ако те пита *„Install with npm and start now?“*, отговори **No**.

```bash
cd client
npm install

# Основни библиотеки
npm install react-router @tanstack/react-query axios @mui/material @mui/icons-material @emotion/react @emotion/styled

# Инструменти за разработка
npm install -D tailwindcss @tailwindcss/vite @tanstack/react-query-devtools @types/youtube
```

| Пакет | За какво |
|---|---|
| `react-router` | Маршрутизация. ⚠️ Във версия 8 **няма** `react-router-dom`, всичко се импортира от `'react-router'`. |
| `@tanstack/react-query` | Кеш и състояния (loading/error) на заявките |
| `axios` | HTTP заявки |
| `@mui/material`, `@mui/icons-material`, `@emotion/*` | Material UI компоненти и иконки (Emotion е стиловият двигател на MUI) |
| `tailwindcss`, `@tailwindcss/vite` | Tailwind CSS 4 (настройва се само с плъгин, без `tailwind.config.js`) |
| `@tanstack/react-query-devtools` | Панел за дебъг на кеша (иконката долу вляво, вижда се само в dev) |
| `@types/youtube` | TypeScript типове за `YT.Player` |

**Настройки след инсталацията:**

1. **Изтрий** `src/App.css` и папката `src/assets` (шаблонът на Vite не ни трябва).
2. **`vite.config.ts`**: добави Tailwind плъгина и проксито (копирай файла от архива).
3. **`tsconfig.app.json`**: в `"types"` добави `"youtube"`:
   ```json
   "types": ["vite/client", "youtube"],
   ```
4. **`src/index.css`**: изтрий съдържанието и сложи (пълната версия е в архива):
   ```css
   @layer theme, base, mui, components, utilities;
   @import 'tailwindcss';
   ```
5. **`src/App.tsx`**: MUI трябва да е в CSS слой, за да не се бие с Tailwind:
   ```tsx
   <StyledEngineProvider enableCssLayer>
     <GlobalStyles styles="@layer theme, base, mui, components, utilities;" />
     ...
   </StyledEngineProvider>
   ```
6. Създай папките в `src/`:
   ```bash
   # PowerShell (от папка client)
   mkdir src/api, src/context, src/pages, src/router, src/theme, src/types, src/utils, src/hooks/common, src/hooks/tracks, src/hooks/mixes, src/hooks/match, src/hooks/stats, src/hooks/youtube, src/components/layout, src/components/common, src/components/tracks, src/components/mixer, src/components/mixes, src/components/match, src/components/stats, src/components/youtube
   # macOS / Linux
   mkdir -p src/{api,context,pages,router,theme,types,utils} src/hooks/{common,tracks,mixes,match,stats,youtube} src/components/{layout,common,tracks,mixer,mixes,match,stats,youtube}
   ```
7. Копирай файловете от архива по картата.

> **Бележка за версиите (ноември 2026):** MUI 9 махна старите props като `InputProps`/`inputProps` на `TextField`, вместо тях е `slotProps={{ input: ..., htmlInput: ... }}`. Махнати са и „system props“ като `<Stack alignItems="center">`, затова за подредба ползвай Tailwind класове или `sx`. Ако четеш стар туториал, имай го предвид.

---

## 7. Къде какво стои (карта на файловете)

### Пътят на една заявка (пример: списъкът с песни)

```
[Браузър] LibraryPage.tsx
   │  const tracks = useGetTracks({ genre: 'pop', sort: 'bpm' })
   ▼
hooks/tracks/useGetTracks.ts        ← useQuery + http.get('/tracks', { params })
   ▼
api/axiosClient.ts                  ← axios с baseURL '/api'
   ▼
vite.config.ts → proxy              ← /api/... → http://localhost:4000/api/...
   ════════════════ мрежа ════════════════
server/src/app.js                   ← app.use('/api', routes)
   ▼
routes/index.js → track.routes.js   ← router.get('/', ctrl.list)
   ▼
controllers/track.controller.js     ← parseTrackQuery(req.query) → service
   ▼
validators/track.validator.js       ← позволени стойности (whitelist)
   ▼
services/track.service.js           ← SELECT ... WHERE genre = $1 ORDER BY bpm
   ▼
PostgreSQL (таблица tracks)
```

### Бекенд: какво има във всеки файл

| Файл | Съдържание |
|---|---|
| `src/index.js` | `app.listen()`, проверка на връзката с базата при старт |
| `src/app.js` | `cors`, `express.json()`, `morgan`, `/api` routes, 404, errorHandler |
| `src/config/env.js` | Чете `.env`, всички настройки на едно място |
| `src/config/db.js` | `Pool` от `pg` + функция `query(text, params)` |
| `src/routes/*.routes.js` | Само „URL + метод → функция“ |
| `src/controllers/*.controller.js` | Валидира вход, вика service, връща статус + JSON |
| `src/services/track.service.js` | SQL за песни: списък с филтри, CRUD, „любими“, най-добри партньори |
| `src/services/mix.service.js` | SQL за миксове (с `JOIN` и `json_build_object` за двете песни) |
| `src/services/match.service.js` | Сравнение на две песни, Mashup рулетка |
| `src/services/stats.service.js` | Статистика с `GROUP BY` |
| `src/services/youtube.service.js` | oEmbed и YouTube Data API (сървърът вика YouTube) |
| `src/validators/*.js` | Проверка на полетата → 400 с грешки по полета |
| `src/middleware/errorHandler.js` | Превръща всички грешки (вкл. на PostgreSQL) в JSON |
| `src/utils/camelot.js` | ⭐ Логиката на хармоничния резултат |

### Фронтенд: страници и маршрути

| Адрес | Страница | Какво показва |
|---|---|---|
| `/` | `pages/HomePage.tsx` | Hero, статистика, разпределение по жанр/настроение, топ миксове |
| `/library` | `pages/LibraryPage.tsx` | Търсене, филтри, сортиране, **групиране**, таблица/карти, CRUD |
| `/tracks/:id` | `pages/TrackDetailsPage.tsx` | **Динамична.** Плейър, детайли, най-добри партньори, миксове |
| `/mixer` | `pages/MixerPage.tsx` | Двата дека + кросфейдър + хармоничен резултат |
| `/mixer/:mixId` | `pages/MixerPage.tsx` | **Динамична.** Отваря запазен микс |
| `/mixes` | `pages/MixesPage.tsx` | Запазени миксове с търсене, филтър и сортиране |
| `/match` | `pages/MatchPage.tsx` | ⭐ Колелото на Camelot + Mashup рулетка + ръчно сравнение |
| `*` | `pages/NotFoundPage.tsx` | 404 |

### Правила „къде добавям ново нещо“

| Искам да добавя… | Къде |
|---|---|
| Нова страница | файл в `pages/` + `<Route>` в `router/AppRoutes.tsx` + адрес в `router/paths.ts` + бутон в `components/layout/navItems.ts` |
| Нова заявка към сървъра | нов hook в `hooks/<област>/` + ключ в `api/queryKeys.ts` + тип в `types/` |
| Нов endpoint | `routes/` → `controllers/` → `services/` (+ `validators/` при POST/PUT) |
| Нова колона в базата | `db/schema.sql` + SELECT/INSERT/UPDATE в `services/` + валидатора + типа в `client/src/types/` |

---

## 8. Как са покрити изискванията

| # | Изискване | Как и къде |
|---|---|---|
| 1 | **Компоненти** | 40 компонента в `components/`, подредени по теми. Например `TrackTable`, `TrackCard`, `KeyChip`, `ErrorState`, `ConfirmDialog` се ползват от няколко страници. |
| 2 | **Маршрутизация** | React Router 8 в `router/AppRoutes.tsx`. **Динамични:** `/tracks/:id` и `/mixer/:mixId` (`useParams`). **404:** `path="*"` → `NotFoundPage`; същата страница се показва и при несъществуващо ID (сървърът връща 404). |
| 3 | **Custom hooks за данни** | **19 hooks за данни** в `hooks/`, всички с `useQuery`/`useMutation` + Axios (`api/axiosClient.ts`). Има GET, POST, PUT, PATCH и DELETE. **В компонентите и страниците няма нито една директна заявка.** Провери с: `grep -rn "http\." client/src/components client/src/pages` → празно. (`useYouTubeIframeApi` зарежда `<script>`, а не данни, затова не е през React Query.) |
| 4 | **Данни** | Собствен бекенд: Express 5 + PostgreSQL, 2 таблици със връзка (FK) |
| 5 | **UI библиотека** | Material UI: `Table`, `Card`, `Dialog`, `TextField`, `Select`, `Autocomplete`, `Slider`, `Rating`, `Accordion`, `ToggleButtonGroup`, `Chip`, `Snackbar`, `Drawer`, `AppBar`, `Switch`, `Tooltip`, `CircularProgress`, `LinearProgress`, `Skeleton` … |
| 6 | **Работа с данни** | **Търсене:** по заглавие/изпълнител (с debounce) и по име на микс. **Филтриране:** жанр, настроение, само любими, мин. оценка, жанр в рулетката. **Сортиране:** 5 полета за песни + посока; миксове по дата/име/оценка/пускания/**хармоничен резултат**. **Групиране:** по жанр или настроение в библиотеката (`utils/groupBy.ts` + `Accordion`) и `GROUP BY` в статистиката. |
| 7 | **Стилизиране** | Tailwind CSS 4 + собствени токени (`@theme` в `index.css`). Адаптивен дизайн: грид с `sm:/md:/lg:`, мобилно меню (`Drawer`), на телефон библиотеката е с карти, таблицата се скролва хоризонтално, формата за песен е на цял екран. |
| 8 | **Състояния на заявките** | `LoadingState` (спинър), `CardsSkeleton`, тънка `LinearProgress` при презареждане; `ErrorState` с бутон „Опитай пак“; `getErrorMessage` превежда всяка грешка на български („Няма връзка със сървъра. Стартиран ли е бекендът?“); грешки по полета във формите; Snackbar при неуспешни действия; грешки на YouTube плейъра (напр. забранено вграждане). |
| 9 | **TypeScript** | Целият фронтенд е на TypeScript (`types/`). Бекендът е на JavaScript, както поиска. |
| 10 | **Минимум 4 страници** | **7 страници + 404** |

**Бонуси за защитата:** оптимистично обновяване (звездичката „любима“), `keepPreviousData` (таблицата не „мига“ при филтриране), React Query Devtools, параметризиран SQL + whitelist за сортиране, `ON DELETE CASCADE`, валидация и на клиента, и на сървъра.

---

## 9. API адреси

Всички започват с `http://localhost:4000/api`.

| Метод | Адрес | Описание |
|---|---|---|
| GET | `/health` | Проверка: сървър + база |
| GET | `/tracks?q=&genre=&mood=&favorite=true&sort=bpm&order=asc` | Списък с търсене, филтри и сортиране |
| GET | `/tracks/:id` | Една песен |
| POST | `/tracks` | Нова песен (`youtube` може да е линк или ID) |
| PUT | `/tracks/:id` | Редакция |
| PATCH | `/tracks/:id/favorite` | Превключва „любима“ |
| DELETE | `/tracks/:id` | Изтриване (+ миксовете с нея) |
| GET | `/tracks/:id/matches?limit=6` | Най-подходящи песни за микс |
| GET | `/tracks/:id/mixes` | Миксове с тази песен |
| GET | `/mixes?q=&minRating=4&sort=compatibility&order=desc` | Миксове |
| GET | `/mixes/:id` | Един микс (с вградени `trackA`, `trackB`) |
| POST | `/mixes` | Запазва микс |
| PUT | `/mixes/:id` | Обновява микс |
| DELETE | `/mixes/:id` | Изтрива микс |
| POST | `/mixes/:id/play` | +1 пускане |
| GET | `/match/compare?a=1&b=2` | Хармоничен резултат за две песни |
| GET | `/match/random?genre=edm&minScore=70` | Mashup рулетка |
| GET | `/stats` | Статистика (`GROUP BY`) |
| GET | `/youtube/oembed?url=...` | Заглавие и канал по линк (без ключ) |
| GET | `/youtube/search?q=...` | Търсене в YouTube (иска `YOUTUBE_API_KEY`) |

Пример за тяло на `POST /api/tracks`:

```json
{
  "youtube": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "title": "Never Gonna Give You Up",
  "artist": "Rick Astley",
  "genre": "pop",
  "mood": "happy",
  "bpm": 113,
  "camelotKey": "4B",
  "energy": 7,
  "isFavorite": false
}
```

Позволени стойности: `genre`: `pop, edm, funk, rock, hiphop, latin, other`; `mood`: `energetic, happy, chill, dark, romantic, epic`; `camelotKey`: `1A`…`12B`.

---

## 10. Чести грешки и решения

| Грешка / симптом | Причина | Решение |
|---|---|---|
| `password authentication failed for user "postgres"` | Грешна парола | Поправи `DB_PASSWORD` в `server/.env` |
| `database "dualdeck" does not exist` | Базата не е създадена | `npm run db:create`, после `npm run db:setup` |
| `connect ECONNREFUSED 127.0.0.1:5432` | PostgreSQL не върви или е на друг порт | Windows: `services.msc` → `postgresql-x64-…` → **Start**. Портът се вижда в pgAdmin (десен бутон на сървъра → Properties → Connection) → сложи го в `DB_PORT` |
| `permission denied for schema public` | Отделен потребител на PostgreSQL 15+ | Като `postgres`: `ALTER DATABASE dualdeck OWNER TO dualdeck_user;` (виж т. 4.5) |
| `'psql' is not recognized…` | `psql` не е в PATH | Ползвай пълния път `"C:\Program Files\PostgreSQL\17\bin\psql.exe"` или просто npm скриптовете (те не искат `psql`) |
| `npm : File …npm.ps1 cannot be loaded because running scripts is disabled` | Ограничение на PowerShell | Изпълни веднъж `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` или ползвай **CMD** терминал |
| `Порт 4000 е зает` | Друга програма ползва порта | Смени `PORT` в `server/.env` **и** `target` в `client/vite.config.ts` |
| Във фронтенда: *„Няма връзка със сървъра…“*; във Vite: `http proxy error … ECONNREFUSED` | Бекендът не е пуснат | Терминал 1: `cd server` → `npm run dev` |
| `Unsupported engine`, `crypto.hash is not a function` или странни грешки при `npm run dev` в client | Стар Node.js | Инсталирай **Node.js 24 LTS**, изтрий `node_modules` и `package-lock.json` в client и пусни `npm install` |
| `Cannot find module 'react-router-dom'` | Код от стар туториал | Във v8: `import { ... } from 'react-router'` |
| *„Собственикът е забранил пускането на видеото в други сайтове“* | Видеото е с изключено вграждане (грешка 101/150) | Избери друго видео. Често официалните клипове на някои лейбъли не се вграждат, а „Official Audio“ версиите се вграждат. |
| *„YouTube плейърът не се зареди“* | Няма интернет или ad-blocker спира youtube.com | Изключи блокера за `localhost` |
| Натискам „Пусни двете“, но тръгва само едното | Мобилен браузър (iOS) пуска едно видео със звук наведнъж | Ползвай миксера на компютър |
| Миниатюрите на песните не се виждат | Няма интернет (идват от `i.ytimg.com`) | Нормално е офлайн |
| Сменям `.env`, но нищо не се променя | `node --watch` не следи `.env` | `Ctrl + C` и пак `npm run dev` |
| Търсенето в YouTube казва „не е включено“ | Няма `YOUTUBE_API_KEY` | Виж т. 5 (по желание) |

---

## 11. Вероятни въпроси на защитата

**1. Защо React Query, а не `useEffect` + `useState`?**
React Query кешира резултатите. Ако два компонента искат едни и същи данни, заявката се прави веднъж. Дава готови `isPending`, `isError`, `error`, `refetch` и сам повтаря неуспешни заявки (настроено в `api/queryClient.ts`: без повторение при 4xx).

**2. Какво е `queryKey` и защо е важен?**
Ключът е „адресът“ на данните в кеша, например `['tracks', 'list', { genre: 'pop' }]`. При смяна на филтъра се сменя ключът и тръгва нова заявка. След мутация `invalidateQueries({ queryKey: ['tracks'] })` маркира като остаряло всичко, което започва с `'tracks'`, и то се презарежда (`api/queryKeys.ts`).

**3. Какво прави `useToggleFavorite`?**
Оптимистично обновяване. В `onMutate` сменяме звездичката в кеша веднага, преди отговора на сървъра, и пазим снимка на старите данни. При грешка `onError` връща снимката (rollback). В `onSettled` инвалидираме, за да се синхронизираме със сървъра.

**4. Как работи динамичната страница `/tracks/:id`?**
`useParams()` дава `id` като текст, превръщаме го в число и го подаваме на `useGetTrack(id)`. Hook-ът има `enabled: id > 0`, т.е. при невалидно ID не тръгва заявка. Ако сървърът върне 404, показваме `NotFoundPage`.

**5. Как пускаш две песни едновременно?**
Два отделни `YT.Player`-а (компонентът `YouTubeDeck`). Родителят ги управлява през `ref` + `useImperativeHandle` (`play`, `pause`, `seekTo`). Силата на звука идва като prop и при промяна викаме `player.setVolume()`.

**6. Как работи кросфейдърът?**
Крива „equal power“: `gainA = cos(x·π/2)`, `gainB = sin(x·π/2)`. В средата двата дека са на ~71%, а не на 50%, защото при 50/50 се чува спад в силата („дупка“). Файл: `utils/crossfader.ts`.

**7. Как се пазиш от SQL injection?**
Всички стойности минават като параметри (`WHERE genre = $1`, `[genre]`) и `pg` ги екранира. Името на колоната за сортиране не може да е параметър, затова е от **whitelist** (`SORT_COLUMNS` в `track.service.js`).

**8. Защо има debounce на търсачката?**
Без него при писане на „avicii“ тръгват 6 заявки. `useDebounce` изчаква 350 ms след последния клавиш.

**9. Защо има `proxy` във `vite.config.ts`?**
Браузърът вижда само `localhost:5173`, а Vite препраща `/api` към `localhost:4000`. Така няма CORS проблеми и в кода няма твърдо записан адрес на сървъра.

**10. Къде е групирането?**
На клиента: `utils/groupBy.ts` групира песните по жанр/настроение и `TrackGroupedView` показва всяка група в `Accordion` с брой и среден BPM. На сървъра: `GROUP BY genre` и `GROUP BY mood` в `stats.service.js`.

**11. Как MUI и Tailwind не си пречат?**
С **CSS cascade layers**. MUI е в слой `mui`, а Tailwind utilities са в по-късен слой, затова `className="..."` винаги печели (`index.css` + `<StyledEngineProvider enableCssLayer>`).

**12. Защо в controllers няма `try/catch`?**
Express 5 сам хваща грешките от `async` функции и ги подава на `errorHandler`. Там всяка грешка става JSON, а грешките на PostgreSQL (23505 дубликат, 23503 липсваща връзка) стават разбираеми съобщения.

**13. Как се смята хармоничният резултат?**
`server/src/utils/camelot.js`: ключ 50% (еднакъв = 100, съсед ±1 = 90, паралелен мажор/минор = 85, ±2 = 65), темпо 35% (с отчитане на half/double time) и енергия 15%.

**14. Защо `MixerRoute` слага `key` на `MixerPage`?**
`/mixer` и `/mixer/:mixId` рендерират един и същ компонент и React би запазил старото състояние. С различен `key` React създава нов миксер при смяна на адреса.

---

## 12. Git (ако сте двама или повече)

От папка `dualdeck/`:

```bash
git init
git add .
git commit -m "Начална версия на DualDeck"
```

`.gitignore` вече изключва `node_modules/` и `.env`, т.е. **паролата ти не се качва**. На защитата искат история, затова правете **малки commit-и по функционалност**:

```bash
git checkout -b feature/mixer           # всеки работи в свой branch
git add .
git commit -m "Миксер: кросфейдър с equal-power крива"
git checkout main
git merge feature/mixer
git log --oneline --graph               # това показвате на защитата
```

За GitHub: създай празно repo → `git remote add origin <url>` → `git push -u origin main`.

---

### Идеи за надграждане (ако искаш още точки)

- Синхронизация на темпото с `player.setPlaybackRate()`
- Плейлисти (нова таблица `playlists` + свързваща `playlist_tracks`)
- Пагинация на библиотеката (`LIMIT`/`OFFSET` + `useInfiniteQuery`)
- Регистрация и вход (JWT), всеки със своите миксове
