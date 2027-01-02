# NTS Frontend (`nts-frontend`)

All frontend applications for the **Velammal Engineering College — NTS Digital Monitoring System**.

---

## Applications Included

| Folder | Module | Stack | Scripts |
|---|---|---|---|
| `.` (`nts-frontend/`) | Main College & NTS Login Portal | React 19 + Vite + TypeScript | `npm run dev`, `npm run build`, `npm run preview` |
| `ELECTRICAL/` | Electrical & HVAC Domain Head Portal | Expo 54 + RN Web + NativeWind + DM Sans | `npm run web`, `npm run typecheck`, `npm run build:web` |
| `HEALTH-CENTER/` | College Health Centre Domain Head Portal | Expo 54 + RN Web + NativeWind + DM Sans | `npm run web`, `npm run typecheck`, `npm run build:web` |
| `HOSTEL/` | VEC Hostel Wardens Domain Head Portal | Expo 54 + RN Web + NativeWind + DM Sans | `npm run web`, `npm run typecheck`, `npm run build:web` |
| `HOUSE-KEEPING/` | House Keeping Domain Head Portal | Expo 54 + RN Web + NativeWind | `npm run web`, `npm run typecheck`, `npm run build:web` |
| `admin-portal/frontend/` | Admin Portal App | Expo 58 + RN Web + NativeWind | `npm run start`, `npm run web` |
| `admin-portal/*.html` | Standalone Role Tracker HTML Pages | Static HTML | Open directly in browser |

---

## Installing Dependencies & Running Locally

Every module manages its own `package.json` and `node_modules/`. Always `cd` into the specific app folder before running `npm` commands.

### Option A — Run Expo Development Servers (`ELECTRICAL`, `HEALTH-CENTER`, `HOUSE-KEEPING`)

```bash
# Example: Electrical & HVAC
cd nts-frontend/ELECTRICAL
npm install
npm run typecheck
npm run web
```

```bash
# Example: College Health Centre
cd nts-frontend/HEALTH-CENTER
npm install
npm run typecheck
npm run web
```

> If Windows displays a Metro port prompt, choose an available port so multiple modules can run side by side.

### Option B — Export Static Web Bundles & Serve on Fixed Ports

Useful when testing multiple domain portals simultaneously or hosting behind a reverse proxy / backend static server:

```bash
# Build & serve Electrical on http://localhost:4173
cd nts-frontend/ELECTRICAL
npm install
npm run build:web
npx serve -s dist -l 4173
```

```bash
# Build & serve Health Centre on http://localhost:4174
cd nts-frontend/HEALTH-CENTER
npm install
npm run build:web
npx serve -s dist -l 4174
```

```bash
# Build & serve Hostel Wardens on http://localhost:4176
cd nts-frontend/HOSTEL
npm install
npm run build:web
npx serve -s dist -l 4176
```

*(Notice `-s` enables Single-Page App fallback routing so client routes like `/notifications`, `/faults-escalations`, and `/staff/EH-501` work on page reload.)*

### Option C — Run the Main Vite Web Portal

```bash
cd nts-frontend
npm install
npm run dev
```

Vite reads `/api` proxy configuration from `nts-frontend/vite.config.ts`. Update `target` there if pointing to a local backend instead of `https://ntsappv1.onrender.com`.

---

## Key Frontend Architecture (Domain Head Portals)

Inside `ELECTRICAL/` and `HEALTH-CENTER/`:

- `App.tsx` + `global.css` + `tailwind.config.js` — Loads **DM Sans** (`@expo-google-fonts/dm-sans`) and configures `#6B0A28` theme tokens.
- `src/types/index.ts` — TypeScript models (`StaffMember`, `HealthTask`/`ElectricalTask`, `FaultTicket` with `incoming`/`outgoing`/`internal` directions, `NotificationItem`, registers, beds, etc.).
- `src/services/storage.ts` — Persistence adapter (`AsyncStorage` / browser `localStorage`); swap with backend HTTP API calls here or in `AppContext.tsx`.
- `src/context/AppContext.tsx` — Centralized state provider and actions (staff attendance, leave cover, task verification, ticket assignment, cross-department escalations, notification read state).
- `src/i18n/translations.ts` — Complete English (`en`) and Tamil (`ta`) UI dictionaries.
- `src/utils/pdfExport.ts` — Print / **Export as PDF** A4 report generator.
