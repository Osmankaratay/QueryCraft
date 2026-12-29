# QueryCraft SQL Academy

**[Open Live Web Preview →](https://osmankaratay.github.io/QueryCraft/)** · **[Download Windows & Android Releases →](https://github.com/Osmankaratay/QueryCraft/releases/latest)**

QueryCraft is a 100% client-side, offline-first SQL learning platform powered by in-browser SQLite (`sql.js` WebAssembly). No backend server, no external database, and no API keys are required.

## Features
- **Structured SQL Academy**: 36 sequential lessons across 10 units in strict prerequisite order, with walkthroughs, live examples, quizzes, and a guided study plan.
- **36 Challenges + 150 Engineering Tickets**: Realistic P1–P3 tickets across 6 business domains (E-Commerce, FinTech, Healthcare, Logistics, Media, SaaS).
- **Sandboxed SQL Workbench**: Real-time SQLite execution, multi-dialect transpiler (SQLite, PostgreSQL, MySQL, T-SQL, Oracle), autocomplete, linter, formatter, and D3 ER Diagrams & Query Execution Plan visualization.
- **Bring Your Own Data**: Import local `.csv`, `.json`, or `.sqlite`/`.db` files into the Sandbox, export results to CSV/JSON/Markdown, and browse your last 50 queries.
- **Timed SQL Mock Interview Mode**: Practice under realistic timed conditions with locked hints and a per-topic readiness report.
- **Local-First Persistence & Backup**: All XP, streaks, badges, and custom scenarios save directly to your browser with one-click JSON export and import.
- **Bilingual (EN / TR) & Installable**: Full English and Turkish localization, offline PWA support, plus standalone Windows `.exe` and Android `.apk` releases.

## Feedback & Contributions

QueryCraft is actively evolving, and **your feedback directly shapes what gets built next!**

- Found a bug, confusing lesson, or tricky edge case? **[Open an Issue →](https://github.com/Osmankaratay/QueryCraft/issues/new)**
- Have an idea for a new SQL dataset, engineering ticket, or feature? Share it in **[GitHub Issues](https://github.com/Osmankaratay/QueryCraft/issues)** or submit a Pull Request.
- If QueryCraft helped you learn or sharpen your SQL skills, a ⭐ on the repo helps more learners discover it!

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
