# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

## Project additions (UX upgrades)

I added several interactive improvements to the dashboard:

- Framer Motion animations on KPI cards and modals
- Preset date filters (Today / 7d / 30d) and an "All" reset
- Simulated Real-time mode (Play/Pause) which appends data periodically
- Export KPI CSV and table CSV; export individual KPI chart as PNG from the modal
- Drag-and-drop widget ordering migrated to `@dnd-kit` (React 19 compatible)
- Lightweight onboarding tour (first-visit modal)
- Keyboard shortcuts: Space or `P` → Play/Pause; `E` → export KPIs; `/` → focus table search
- **Richer demo data**: KPIs have `unit`, `target`, `threshold`, `lastUpdated`; charts include 90-day series, `baseline`, and `anomalies`; table has extra fields and severity badges; per-machine series & alerts added for demo use

Key files changed: `src/App.jsx`, `src/components/KpiCard.jsx`, `src/components/KpiSection.jsx`, `src/components/LineChart.jsx`, `src/components/DataTable.jsx`, `src/components/Onboarding.jsx`, `src/components/Modal.jsx`, `src/index.css`, `src/data/dummyData.js`.

If you want, I can add a short screen-recording or screenshots of the new interactions.