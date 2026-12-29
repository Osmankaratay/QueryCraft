# QueryCraft SQL Academy

QueryCraft is a 100% client-side, offline-first SQL learning platform powered by in-browser SQLite (`sql.js` WebAssembly). No backend server, no external database, and no API keys are required.

## Features
- **Structured SQL Academy**: 8 units of interactive lessons, walkthroughs, quizzes, and a guided study plan.
- **Engineering Ticket Queue**: Realistic P1–P3 tickets across 6 business domains (E-Commerce, FinTech, Healthcare, Logistics, Media, SaaS).
- **Sandboxed SQL Workbench**: Real-time SQLite execution, SQL dialect transpiler, autocomplete, linter, formatter, and D3 query execution plan visualization.
- **Local-First Persistence & Backup**: All XP, streaks, badges, and custom scenarios save directly to your browser with one-click JSON export and import.
- **Bilingual (EN / TR) & Installable**: Full English and Turkish localization, offline PWA support, and Windows / Android packaging scripts.

## Run Locally

**Prerequisites:** Node.js 18+

```bash
npm install
npm run dev
```

## Build for Production

```bash
npm run build
npm run preview
```

See [packaging/README.md](packaging/README.md) for building standalone Windows `.exe` installers and Android `.apk` packages.
