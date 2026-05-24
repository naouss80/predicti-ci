# PRÉDICT CI — Project Brief for Claude Code

> Save this file as `CLAUDE.md` in your project root. Claude Code reads it automatically at every session start.

---

## What you are building

**PRÉDICT CI** — a mobile-first prediction market web app for Côte d'Ivoire (Ivory Coast).
Users bet play-money (XOF) on binary YES/NO outcomes of real-world events: news announcements,
celebrity appearances, and cultural moments. **No sports. No real payments. French UI throughout.**

This is a demo to show to a business partner. Make it look production-grade.

---

## Build order — follow this sequence strictly

1. Docker config (`Dockerfile`, `docker-compose.yml`, `.dockerignore`, `Makefile`)
2. Next.js project scaffold + `package.json` + `next.config.ts`
3. Tailwind CSS v4 + global styles + design tokens
4. Database schema (Drizzle ORM + SQLite) + seed script
5. API route handlers
6. UI screens: Login → Home → Market detail → Portfolio
7. End-to-end smoke test of the full flow

Do not move to the next step until the current one compiles and runs.

---

## Tech stack — non-negotiable choices

| Concern | Choice | Reason |
|---|---|---|
| Framework | Next.js 15, App Router, TypeScript strict | SSR + API routes in one repo |
| Styling | Tailwind CSS v4 | Utility-first, mobile-first |
| Database | SQLite via `better-sqlite3` + Drizzle ORM | No external DB; file persists in Docker volume |
| Package manager | pnpm | Faster, better Docker layer caching |
| Session | Cookie `predicti_uid` (plain string UUID) | No auth library needed |
| Icons | Lucide React | Clean, lightweight |

---

## Docker configuration

### `Dockerfile` — multi-stage, Node 20 Alpine

```dockerfile
FROM node:20-alpine AS base
RUN corepack enable pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
RUN mkdir -p /app/data && chown nextjs:nodejs /app/data
USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]
```

### `docker-compose.yml`

```yaml
services:
  predicti-ci:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    environment:
      - DATABASE_URL=/app/data/predicti.db
      - NODE_ENV=production
    restart: unless-stopped

  predicti-ci-dev:
    build:
      context: .
      target: deps
    ports:
      - "3001:3000"
    volumes:
      - .:/app
      - /app/node_modules
      - ./data:/app/data
    environment:
      - DATABASE_URL=/app/data/predicti.db
      - NODE_ENV=development
    command: pnpm dev
    profiles:
      - dev
```

### `Makefile`

```makefile
.PHONY: dev prod stop reset logs

dev:
	docker compose --profile dev up predicti-ci-dev

prod:
	docker compose up --build predicti-ci

stop:
	docker compose down

reset:
	docker compose down
	rm -rf ./data

logs:
	docker compose logs -f
```

### `.dockerignore`

```
node_modules
.next
.git
data
*.md
.env*
```

### `next.config.ts` — required for Docker standalone output

```ts
import type { NextConfig } from 'next'

const config: NextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['better-sqlite3'],
  },
}

export default config
```

---

## Database schema — `src/db/schema.ts`

Use Drizzle ORM with SQLite. Create the database at the path in `DATABASE_URL` env var (default: `./data/predicti.db`).

```ts
// Tables:

users
  id          TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8))))
  name        TEXT NOT NULL
  wallet_xof  INTEGER NOT NULL DEFAULT 10000
  created_at  TEXT DEFAULT (datetime('now'))

markets
  id               TEXT PRIMARY KEY
  question         TEXT NOT NULL
  category         TEXT NOT NULL
  category_color   TEXT NOT NULL
  category_icon    TEXT NOT NULL        -- lucide icon name
  yes_prob         REAL NOT NULL        -- 0–100
  volume_xof       INTEGER DEFAULT 0
  expires_at       TEXT NOT NULL
  description      TEXT NOT NULL
  resolution_src   TEXT NOT NULL
  is_featured      INTEGER DEFAULT 0   -- 1 = true
  is_open          INTEGER DEFAULT 1   -- 1 = open

bets
  id           TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(8))))
  user_id      TEXT NOT NULL REFERENCES users(id)
  market_id    TEXT NOT NULL REFERENCES markets(id)
  side         TEXT NOT NULL            -- 'YES' | 'NO'
  amount_xof   INTEGER NOT NULL
  prob_at_bet  REAL NOT NULL
  payout_xof   INTEGER NOT NULL
  created_at   TEXT DEFAULT (datetime('now'))
```

### Seed data — insert on first run (check if markets table is empty)

```ts
const SEED_MARKETS = [
  {
    id: 'm1',
    question: "Le gouvernement annoncera-t-il la baisse du prix du carburant avant le 30 juin ?",
    category: "Politique",
    category_color: "#FF6B2B",
    category_icon: "Landmark",
    yes_prob: 42,
    volume_xof: 87400,
    expires_at: "30 juin 2026",
    description: "Le ministère des Hydrocarbures est attendu sur une révision des prix à la pompe.",
    resolution_src: "Communiqué officiel du ministère des Hydrocarbures ou annonce RTI.",
    is_featured: 1,
    is_open: 1,
  },
  {
    id: 'm2',
    question: "Aya Nakamura sera-t-elle présente aux BET Awards 2026 ?",
    category: "Célébrités",
    category_color: "#C050E8",
    category_icon: "Star",
    yes_prob: 71,
    volume_xof: 124000,
    expires_at: "25 juin 2026",
    description: "La superstar est attendue sur le tapis rouge des BET Awards à Los Angeles.",
    resolution_src: "Photos AFP ou communiqué officiel BET Networks.",
    is_featured: 0,
    is_open: 1,
  },
  {
    id: 'm3',
    question: "La BCEAO baissera-t-elle son taux directeur en juillet 2026 ?",
    category: "Économie",
    category_color: "#2196F3",
    category_icon: "TrendingDown",
    yes_prob: 28,
    volume_xof: 56200,
    expires_at: "15 juil. 2026",
    description: "Le Comité de Politique Monétaire de la BCEAO se réunit en juillet.",
    resolution_src: "Communiqué officiel BCEAO post-réunion du Comité de Politique Monétaire.",
    is_featured: 0,
    is_open: 1,
  },
  {
    id: 'm4',
    question: "Tiakola sortira-t-il un nouvel album avant décembre 2026 ?",
    category: "Musique",
    category_color: "#E91E8C",
    category_icon: "Music",
    yes_prob: 63,
    volume_xof: 93100,
    expires_at: "1 déc. 2026",
    description: "Après Mélo, le chanteur est attendu avec un nouvel opus avant la fin de l'année.",
    resolution_src: "Annonce officielle label ou sortie sur plateformes de streaming.",
    is_featured: 0,
    is_open: 1,
  },
  {
    id: 'm5',
    question: "Le terminal T3 de l'aéroport FHB ouvrira-t-il ses portes avant fin 2026 ?",
    category: "Société",
    category_color: "#009688",
    category_icon: "Plane",
    yes_prob: 55,
    volume_xof: 41800,
    expires_at: "31 déc. 2026",
    description: "Le Terminal 3 de l'aéroport Félix Houphouët-Boigny est en cours de construction.",
    resolution_src: "Annonce officielle AERIA ou Ministère des Transports de Côte d'Ivoire.",
    is_featured: 0,
    is_open: 1,
  },
]
```

---

## Design system — apply everywhere

```css
/* CSS variables — add to globals.css */
--bg:        #0B0C14;   /* page background */
--surface:   #141626;   /* cards, headers */
--border:    #1e2035;   /* card borders */
--accent:    #FF6B2B;   /* primary orange */
--yes:       #2ADE85;   /* OUI / green */
--no:        #FF3B62;   /* NON / red */
--text:      #EEEDF8;   /* primary text */
--muted:     #44466A;   /* secondary text */
--dim:       #252740;   /* very muted */
```

Rules:
- Max content width: **430px**, centered on desktop, full-width on mobile
- Font: `system-ui, -apple-system, 'SF Pro Text', 'Helvetica Neue', sans-serif`
- All user-visible strings in **French**
- Mobile-first Tailwind (no `sm:` needed for core layout)
- Bottom navigation is always visible on home / market / portfolio screens

---

## Probability update logic (LMSR simplified)

Run this server-side when a bet is confirmed:

```ts
function updateProb(currentYesProb: number, side: 'YES' | 'NO', amountXof: number): number {
  const impact = Math.min(amountXof / 1500, 7) // max 7% shift per bet
  if (side === 'YES') {
    return Math.min(95, currentYesProb + impact * (1 - currentYesProb / 100))
  } else {
    return Math.max(5, currentYesProb - impact * (currentYesProb / 100))
  }
}

function calcPayout(amountXof: number, probPercent: number): number {
  return Math.round(amountXof * 100 / probPercent)
}
```

---

## API routes — Next.js Route Handlers (`src/app/api/`)

| Method | Path | Body / Returns |
|---|---|---|
| POST | `/api/users` | `{ name }` → creates user, returns `{ id, name, wallet_xof }` |
| GET | `/api/users/[id]` | Returns user + wallet |
| GET | `/api/markets` | Returns all open markets |
| GET | `/api/markets/[id]` | Returns single market |
| POST | `/api/bets` | `{ userId, marketId, side, amountXof }` → validates wallet, records bet, updates probability, returns bet + updated market |

---

## Session handling

On login (POST `/api/users`):
- Create user in DB
- Set cookie `predicti_uid=<userId>` (httpOnly, sameSite lax, 30-day maxAge)
- Redirect to `/home`

On every page load:
- Read `predicti_uid` cookie from request
- If missing → redirect to `/login`
- If present → fetch user from DB

Use Next.js `cookies()` from `next/headers` in Server Components and Route Handlers.

---

## UI screens

### `/login`
- Full-screen dark layout, centered
- Orange rounded-square logo + "PRÉDICT CI" wordmark
- Label: "VOTRE PRÉNOM" → text input (required, auto-focus)
- Label: "NUMÉRO (DÉMO)" → disabled input, placeholder "+225 07 XX XX XX XX"
- CTA button: "Démarrer le démo" (orange, full-width, rounded)
- On submit → POST `/api/users` → redirect `/home`
- Footer: "Mode démo · Solde de départ : 10 000 XOF"

### `/home`
- Top bar: "BONJOUR, [NAME]" (small, muted) + wallet in XOF (orange, bold 22px)
- Section label: "⭐ MARCHÉ VEDETTE" → featured market (large card, full probability bar)
- Section label: "MARCHÉS OUVERTS" → remaining markets (compact cards with mini bars)
- Bottom nav: Accueil | Portefeuille
- Probability bar: left side YES green, right side NO red, animated CSS transition

### `/market/[id]`
- Top bar: back arrow + category badge (pill, category color)
- Question text (16px semibold, line-height 1.45)
- Stats card: large YES% (green) / NO% (red), 12px probability bar, volume + expiry
- Resolution source (12px, muted, line-height 1.6)
- Bet panel:
  - 4 quick-select amount chips: 500 / 1k / 2k / 5k (orange when selected)
  - Two buttons: OUI (green border) / NON (red border) — each shows prob% and potential payout
  - On select → confirmation card: "Confirmer le pari", shows stake + "Gain potentiel: X XOF"
  - Two buttons in confirm: "Annuler" (gray) | "Confirmer ✓" (YES=green, NO=red)
  - On confirm → POST `/api/bets` → redirect `/portfolio`
- Bottom nav

### `/portfolio`
- Header: "Portefeuille" + "Solde : X XOF" (orange)
- If no bets: empty state with wallet icon and "Aucun pari placé"
- Bet cards: question (2-line clamp), side badge (OUI green / NON red + prob%), stake, potential payout, date
- Bottom nav

---

## Bottom navigation component

Two tabs only:
- **Accueil** — `Home` lucide icon → `/home`
- **Portefeuille** — `Wallet` lucide icon → `/portfolio`

Active tab: orange icon + bold label. Inactive: `--muted` color.
Fixed to bottom inside the 430px container (use `sticky bottom-0` or layout flex column).

---

## XOF formatting

```ts
export const formatXOF = (n: number) =>
  Math.round(n).toLocaleString('fr-FR') + '\u202fXOF'
// → "10 000 XOF"
```

---

## First message to send after `claude` starts

After you drop this file into the project root and run `claude`, send this as your first message:

```
Read CLAUDE.md completely, then build the full PRÉDICT CI app following the build order.
Start with Docker — do not write any application code until Dockerfile, docker-compose.yml,
.dockerignore, and Makefile are complete and verified. After Docker, scaffold Next.js with pnpm,
then proceed through each step in the build order. Confirm each step before moving to the next.
```

---

## Done means

- `make dev` starts the dev container and the app is accessible at http://localhost:3001
- `make prod` builds the production image and serves at http://localhost:3000
- Full user flow works: Login → Home → tap market → bet OUI/NON → confirm → Portfolio shows the bet
- Wallet decrements correctly on each bet
- Probability bar updates after each bet
- Data persists across `docker compose down` and `docker compose up` (SQLite volume)
