# Renewal Engine — CSP Lite

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![No Backend](https://img.shields.io/badge/backend-none-lightgrey?style=flat-square)
![Privacy](https://img.shields.io/badge/data-local_only-teal?style=flat-square)

**A lightweight Customer Success Platform for managing renewals, risks, and account portfolios — entirely in your browser.**

[Features](#features) · [Getting Started](#getting-started) · [Usage](#usage) · [Architecture](#architecture) · [Data Model](#data-model)

</div>

---

Renewal Engine (CSP Lite) is a single-file Customer Success Platform built in vanilla HTML, CSS, and JavaScript. It simulates a full CS ops environment — 4 CSMs each managing 25 accounts across industry verticals — with a CS Manager view, renewal pipeline, risk tracking, CTA management, and reporting. No install, no backend, no dependencies.

> 🔒 **All data stays on your device.** State is persisted to `localStorage`. The app works fully offline after first load (Google Fonts excluded).

---

## Features

### 🏠 CS Manager Dashboard
Top-level overview for the CS Manager role — aggregate health scores, ARR at risk, renewal forecast, and CTA summary across the full portfolio of 100 accounts.

### 👤 My Portfolio
CSM-level view showing each rep's 25 assigned accounts with health scores, ARR, cohort classification (Stuck / Traction / Value / Embedded), renewal dates, and 7-day health delta indicators.

### 🔄 Renewal Pipeline
Track renewals by stage and timeline. Filter by CSM, vertical, or renewal window. See ARR at risk by cohort and forecast renewal outcomes.

### ⚠️ Risk Center
Centralised risk register across all accounts. Risks are categorised by type (Product, Value, Engagement, Commercial, Support) and severity (Red / Yellow / Green). Create, update, and resolve risks with a full activity log.

### ✅ CTA Center
Call-To-Action management for proactive CS motions. CTAs are linked to accounts and playbooks (EBR Cadence, Renewal Stage Progression, Risk Recovery, Adoption Recovery, Executive Alignment). Filter by type, assignee, or status.

### 📊 Reports
Aggregate reporting across the CS team — renewal attainment, health score distribution, CTA completion rates, intervention effectiveness, and risk resolution trends.

### 🔧 Admin
Manage users, verticals, and playbook configuration. View system activity and audit logs.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Single-page app shell, semantic layout, navigation |
| CSS3 | Custom design system — Space Grotesk + IBM Plex Sans typography, responsive sidebar layout, component styles |
| JavaScript (ES2020) | All application logic — routing, state management, mock data generation, UI rendering |
| Google Fonts | Space Grotesk (headings), IBM Plex Sans (body), IBM Plex Mono (data) |

**Zero dependencies. No build step. No framework. No package manager required.**

---

## Getting Started

### Option A — Open directly in browser

```bash
# Clone the repo
git clone https://github.com/dnd1097/renewal-engine.git
cd renewal-engine

# Open index.html in your browser
open index.html
```

### Option B — Serve locally (recommended for full functionality)

```bash
# Using Python (built into macOS)
python3 -m http.server 8080
# → http://localhost:8080

# Or using Node.js npx
npx serve .
# → http://localhost:3000
```

No `npm install` required.

---

## Usage

1. **CS Manager Dashboard** — the default view on launch. Shows portfolio-wide KPIs and health summary.
2. **My Portfolio** — switch to a CSM's account list. Health scores and cohort badges update in real time as you navigate.
3. **Renewal Pipeline** — view and filter upcoming renewals. Identify high-ARR accounts approaching renewal within 90 days.
4. **Risk Center** — review open risks by severity. Create a new risk, log an intervention, or mark a risk as resolved.
5. **CTA Center** — see open CTAs by playbook and assignee. Update CTA status or create follow-up actions.
6. **Reports** — review team-level performance metrics and trend charts.
7. **Admin** — configure verticals, user assignments, and playbook templates.

Navigation persists your last-visited route in `localStorage` so the app reopens on the same page.

---

## Architecture

```
renewal-engine/
├── index.html       — app shell, navigation sidebar, route containers
├── styles.css       — full design system: layout, typography, components, data tables
└── app.js           — all application logic:
                         · Mock data generation (100 accounts, risks, CTAs, meetings)
                         · Client-side router (hash-based)
                         · View renderers for each route
                         · localStorage persistence
                         · UI event handlers
```

### Key Design Decisions

- **Single-file JS** — all logic lives in `app.js` with no module bundler. Functions are namespaced by route (e.g. `renderDashboard`, `renderRenewals`) for clarity.
- **Mock data engine** — `generateMockData()` procedurally creates a realistic dataset: 4 CSMs × 25 accounts, with risks, CTAs, interventions, and meetings seeded deterministically from account index so the data is consistent across reloads.
- **Hash router** — navigation is handled via `data-route` button attributes and a central `navigate(route)` function, with the active route stored in `localStorage`.
- **localStorage persistence** — the full app state object is serialised under the key `cspLite.demo.v3` and rehydrated on load.
- **No external dependencies** — the entire app (HTML + CSS + JS) loads from 3 files, making it trivially portable and auditable.

---

## Data Model

| Entity | Description |
|---|---|
| **Users** | 1 CS Manager + 4 CSMs, each with vertical assignment |
| **Accounts** | 100 accounts (25 per CSM) with health score, ARR, cohort, renewal date, sponsor |
| **Risks** | Per-account risk records with type, severity, owner, and resolution status |
| **CTAs** | Call-To-Action records linked to accounts and playbooks |
| **Interventions** | Logged CS touchpoints (EBR, Renewal Call, Training, Pulse Check, etc.) |
| **Meetings** | Scheduled meetings linked to accounts and CSMs |
| **Alerts** | System-generated alerts for health score changes and upcoming renewals |

### Cohort Classifications

| Cohort | Description |
|---|---|
| **Stuck** | Low adoption, at-risk renewal |
| **Traction** | Growing usage, improving health |
| **Value** | Realising ROI, stable renewal |
| **Embedded** | Deep adoption, expansion candidate |

### Industry Verticals

FSI · Consumer · TMT · Enterprise / Life Sciences

---

## Privacy

CSP Lite was deliberately designed with no server component:

- ✅ No analytics, tracking, or telemetry
- ✅ No network requests at runtime (Google Fonts load on first visit only)
- ✅ All data is generated locally and never leaves your device
- ✅ Clearing browser site data resets the app to its initial state

---

## License

MIT

---

<div align="center">
  <sub>Built with Vanilla JS · Designed for personal use</sub>
</div>
