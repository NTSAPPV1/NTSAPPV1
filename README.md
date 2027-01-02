# Velammal NTS Digital Monitoring System (`NTSAPPV1`)

Frontend workspace and backend integration guide for the **Velammal Engineering College — Non-Teaching Staff (NTS) Digital Monitoring System**.

---

## Repository Structure

```text
NTSAPPV1/
├── nts-frontend/                  # All frontend applications & portals
│   ├── index.html                 # Root Vite landing/login portal
│   ├── package.json               # Main Vite portal dependencies & scripts
│   ├── vite.config.ts             # Vite dev server + /api proxy config
│   ├── src/                       # Main React + Vite web portal source
│   ├── ELECTRICAL/                # Electrical & HVAC Domain Head app (Expo + RN Web)
│   ├── HEALTH-CENTER/             # College Health Centre Domain Head app (Expo + RN Web)
│   ├── HOSTEL/                    # VEC Hostel Wardens Domain Head app (Expo + RN Web)
│   ├── HOUSE-KEEPING/             # House Keeping Domain Head app (Expo + RN Web)
│   └── admin-portal/              # Standalone HTML trackers & Expo admin-portal frontend
├── server.js                      # Existing Express + Nodemailer OTP service (port 3001)
└── README.md                      # You are here
```

> Full frontend runbooks and per-app scripts live in [`nts-frontend/README.md`](./nts-frontend/README.md).

---

## Prerequisites

- **Node.js**: v20+ recommended (verified with Node v22.17.0)
- **npm**: bundled with Node.js

---

## Quick Start (Frontend Apps)

Each app under `nts-frontend/` has its own `package.json`. Install and run inside the specific app folder you want to launch.

### 1. Electrical & HVAC Domain Head (`nts-frontend/ELECTRICAL`)

```bash
cd nts-frontend/ELECTRICAL
npm install

# Type-check
npm run typecheck

# Run interactive Expo web dev server
npm run web

# Or build static web bundle into dist/ and serve locally
npm run build:web
npx serve -s dist -l 4173
```

Open: `http://localhost:4173` (when served via `serve -s dist -l 4173`) or the Expo web URL printed in the terminal.

### 2. College Health Centre Domain Head (`nts-frontend/HEALTH-CENTER`)

```bash
cd nts-frontend/HEALTH-CENTER
npm install

# Type-check
npm run typecheck

# Run interactive Expo web dev server
npm run web

# Or build static web bundle into dist/ and serve locally
npm run build:web
npx serve -s dist -l 4174
```

Open: `http://localhost:4174`.

### 3. VEC Hostel Wardens Domain Head (`nts-frontend/HOSTEL`)

```bash
cd nts-frontend/HOSTEL
npm install
npm run typecheck
npm run web

# Or build static web bundle into dist/ and serve locally
npm run build:web
npx serve -s dist -l 4176
```

Open: `http://localhost:4176`.

### 4. House Keeping Domain Head (`nts-frontend/HOUSE-KEEPING`)

```bash
cd nts-frontend/HOUSE-KEEPING
npm install
npm run typecheck
npm run web
```

### 5. Main College Web Portal (`nts-frontend/`)

```bash
cd nts-frontend
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

### 6. Admin Portal App (`nts-frontend/admin-portal/frontend`)

```bash
cd nts-frontend/admin-portal/frontend
npm install
npm run web
```

---

## Local OTP Mail Server (`server.js`)

`server.js` at the repository root provides OTP email verification on `http://127.0.0.1:3001`:

- `POST /api/send-otp` — sends a 6-digit OTP via Gmail/Nodemailer (`{ email }`)
- `POST /api/verify-otp` — verifies the OTP (`{ email, otp }`)

To run it locally:

1. Copy `nts-frontend/.env.example` to `.env` at the repo root and set:
   ```env
   MAIL_USER=yourmail@gmail.com
   MAIL_PASS=your16letterapppassword
   ```
2. Install dependencies (`express`, `nodemailer` — also declared in `nts-frontend/package.json`) and run:
   ```bash
   node --env-file=.env server.js
   ```

---

## Notes for the Backend Team

1. **API Proxy (`nts-frontend/vite.config.ts`)**:
   - Currently proxies `/api` requests to `https://ntsappv1.onrender.com`.
   - When developing locally against your new backend server, update `server.proxy['/api'].target` in `nts-frontend/vite.config.ts` (for example to `http://localhost:3001` or your local API port).
2. **Domain Head Data Persistence & API Handoff**:
   - `ELECTRICAL`, `HEALTH-CENTER`, and `HOUSE-KEEPING` currently initialize demo/schedule state via `src/utils/seedData.ts` and persist client state in `@react-native-async-storage/async-storage` via `src/services/storage.ts`.
   - All domain mutations (tasks, attendance, leave cover, registers, inter-department escalations `incoming` / `outgoing`, ticket assignment, and Notification Inbox read states) are centralized in `src/context/AppContext.tsx` so backend REST/WebSocket calls can be wired in cleanly without touching screen UI code.
