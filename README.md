# DCA Planner & Saver

Full-stack Dollar-Cost Averaging (DCA) investment planning web application (KIC Software Engineer Recruitment 2027 — Round 2).

## Tech Stack & Rationale

- **Frontend — Next.js (App Router), TypeScript, Tailwind CSS, Recharts:** Clean routing (`/` calculator & `/plans/[id]` detail page), fast responsive UI, and clear stacked bar visualization for principal vs. compound profit.
- **Backend — Express.js, TypeScript, Zod:** Keeps Frontend and Backend in one language (TypeScript) for simple local setup, with strict Zod validation returning `400 Bad Request` on invalid inputs and server-side DCA calculation as the single source of truth.
- **Database — PostgreSQL + Prisma ORM:** Structured relational storage suited for financial data, `JSONB` for yearly breakdowns, and type-safe CRUD with reproducible migrations.

## Setup & Run Instructions

### Prerequisites
- Node.js `>= 20` and npm
- PostgreSQL running locally on port `5432` (or Docker via `docker compose up -d`)

### 1. Backend (`http://localhost:4000`)
```bash
cd backend
npm install
cp .env.example .env
# Update DATABASE_URL in backend/.env with your PostgreSQL credentials (database: dca_planner)
npx prisma generate
npx prisma migrate dev
npm run dev
```

### 2. Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Description | Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Health check | `200` |
| `POST` | `/calculate` | Calculate DCA summary & yearly breakdown | `200` / `400` |
| `POST` | `/plans` | Calculate server-side and save a new plan | `201` / `400` |
| `GET` | `/plans` | List all saved plans | `200` |
| `GET` | `/plans/:id` | Get full details of a saved plan | `200` / `404` |
| `PUT` | `/plans/:id` | Update a saved plan and recalculate server-side | `200` / `400` / `404` |
| `DELETE` | `/plans/:id` | Delete a saved plan | `200` / `404` |

## AI Usage Log

- Used **Gemini (Antigravity)** for full-stack scaffolding, Express/Prisma API implementation, Next.js UI components, and unit tests, plus **Nano Banana** for initial UI mockups.
- AI initially included a placeholder user avatar/bell in the UI mockup despite the no-login requirement, so those elements were removed from the actual frontend.
- Replaced loose numeric coercion with strict Zod `z.number()` rules so empty strings, `null`, and non-numeric values return `400 Bad Request`, and pinned Prisma to v6 for `schema.prisma` compatibility.
- Adjusted currency display to Thai Baht (`฿` / THB) and manually verified persistence, validation, and `.env` exclusion before pushing.
