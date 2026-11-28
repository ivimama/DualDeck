# DualDeck – a two-track YouTube mixer

A coursework project for Web Design. DualDeck plays two YouTube tracks at the same time, lets you blend them with a crossfader, and saves your mixes to its own database.

## Contents

1. [Prerequisites](#1-prerequisites)
2. [Project structure](#2-project-structure)

---

## 1. Prerequisites

| Tool | Version |
|---|---|
| Node.js | 24 LTS (minimum 22.22) |
| npm | Comes with Node.js |
| PostgreSQL | 14 or newer |
| Git | Any |
| VS Code | Any |

Node.js must be at least 22.22, because React Router 8 and Vite 8 don't run on older versions. Download the LTS release from <https://nodejs.org>. If `node -v` prints `v20...` or `v18...`, update it.

For PostgreSQL, keep the password of the `postgres` user that you set during installation, and make sure the service is running:

- **Windows:** press `Win + R`, run `services.msc`, find `postgresql-x64-<version>` and check that its status is *Running*. If it isn't, right-click it and choose *Start*.
- **macOS (Homebrew):** `brew services list`
- **Linux:** `sudo systemctl status postgresql`

Optional VS Code extensions: Tailwind CSS IntelliSense and Prettier. VS Code suggests them when you open the project.

---

## 2. Project structure

```
dualdeck/
├── README.md
├── .gitignore
│
├── server/                      # Backend (Express + PostgreSQL, JavaScript)
│   ├── package.json             # Dependencies and npm scripts (dev, db:create, db:setup)
│   ├── .env.example             # Settings template, copy it to .env
│   ├── db/
│   │   ├── schema.sql           # CREATE TABLE for tracks and mixes
│   │   └── seed.sql             # 20 sample tracks and 3 mixes
│   ├── scripts/
│   │   ├── db-create.js         # Creates the "dualdeck" database
│   │   ├── db-setup.js          # Runs schema.sql and seed.sql
│   │   └── db-errors.js         # Translates PostgreSQL errors into Bulgarian
│   └── src/
│       ├── index.js             # Starts the server
│       ├── app.js               # Express setup: middleware and routes
│       ├── config/              # env.js (reads .env), db.js (PostgreSQL connection)
│       ├── routes/              # Maps URLs to controller functions
│       ├── controllers/         # Reads the request, calls a service, returns JSON
│       ├── services/            # All SQL queries live here
│       ├── validators/          # Input validation
│       ├── middleware/          # 404 and central error handling
│       └── utils/               # Camelot logic, YouTube helpers, HttpError
│
└── client/                      # Frontend (React + Vite + TypeScript)
    ├── package.json
    ├── vite.config.ts           # Tailwind plugin and /api proxy to localhost:4000
    ├── index.html
    └── src/
        ├── main.tsx             # Entry point
        ├── App.tsx              # Providers (MUI, React Query, Router, notifications)
        ├── index.css            # Tailwind and custom colors/fonts
        ├── api/                 # Axios instance, QueryClient, cache keys, error handling
        ├── hooks/               # All requests (React Query + Axios)
        │   ├── tracks/          # useGetTracks, useGetTrack, useCreateTrack, useUpdateTrack,
        │   │                    # useDeleteTrack, useToggleFavorite, useGetTrackMatches, useGetTrackMixes
        │   ├── mixes/           # useGetMixes, useGetMix, useCreateMix, useUpdateMix,
        │   │                    # useDeleteMix, useRegisterMixPlay
        │   ├── match/           # useGetRandomMatch, useCompareTracks
        │   ├── stats/           # useGetStats
        │   ├── youtube/         # useYouTubeOEmbed, useYouTubeSearch, useYouTubeIframeApi
        │   └── common/          # useDebounce, useNotify
        ├── pages/               # 7 pages, one per route
        ├── components/          # Reusable components, grouped by feature
        │   ├── layout/          # Navbar, Footer, Layout, Logo
        │   ├── common/          # LoadingState, ErrorState, EmptyState, ConfirmDialog, PageHeader
        │   ├── tracks/          # Table, cards, filters, grouped view, form
        │   ├── mixer/           # YouTubeDeck, DeckPanel, Crossfader, MasterControls, ...
        │   ├── mixes/           # MixCard, MixFilters
        │   ├── match/           # CamelotWheel, ScoreGauge, MatchResult, ...
        │   ├── stats/           # StatCard, DistributionBars
        │   └── youtube/         # YouTubeSearchPanel
        ├── router/              # AppRoutes.tsx (routes), paths.ts (URLs)
        ├── context/             # Notifications (Snackbar)
        ├── theme/               # MUI theme
        ├── types/               # TypeScript types (Track, Mix, ...)
        └── utils/               # Formatting, grouping, Camelot, crossfader helpers
```