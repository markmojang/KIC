# DCA Planner & Saver

Full-stack Dollar-Cost Averaging (DCA) investment planning application built for the **Kasetsart Investment Club (KIC) Software Engineer Recruitment 2027 — Round 2**.

Users can calculate monthly-compounded DCA returns on the server, visualize Principal vs. Compound Profit over time (Chart or Yearly Table), save named investment plans with an optional target asset/ticker to PostgreSQL, inspect full plan details (`/plans/[id]`), and delete plans.

---

## Tech Stack & Engineering Rationale

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Recharts | App Router provides clean routing (`/` calculator + `/plans/[id]` detail page), Tailwind enables responsive fintech UI states, and Recharts renders interactive stacked bar charts cleanly. |
| **Backend** | Express.js, TypeScript, Zod | Keeping both Frontend and Backend in TypeScript ensures consistent data contracts and simple local setup. Express provides a transparent REST layer, while Zod enforces strict schema validation (`400 Bad Request`) without `z.coerce` type ambiguity. |
| **Database** | PostgreSQL + Prisma ORM | Financial planning data has a structured schema that benefits from PostgreSQL's relational integrity and `JSONB` storage for yearly breakdowns. Prisma provides type-safe queries and reproducible migrations. |

### Why Server-Side Calculation?
All compound return calculations run on the Express backend (`POST /api/calculate` and `POST /api/plans`) rather than the client. This establishes the server as the **Single Source of Truth**, prevents clients from submitting tampered totals when saving plans, and keeps calculation rules consistent across any future consumer.

---

## Project Structure

```text
.
├── backend/
│   ├── prisma/schema.prisma          # PostgreSQL Plan model
│   ├── src/
│   │   ├── app.ts                    # Express app, CORS, routes, error handler
│   │   ├── index.ts                  # Server entry point
│   │   ├── lib/prisma.ts             # Shared PrismaClient singleton
│   │   ├── middleware/errorHandler.ts# Maps Zod, JSON syntax, and Prisma errors
│   │   ├── routes/
│   │   │   ├── calculate.routes.ts   # POST /api/calculate
│   │   │   └── plans.routes.ts       # CRUD endpoints for /api/plans
│   │   ├── schemas/dca.schema.ts     # Strict Zod request validation
│   │   └── services/dcaCalculator.ts # Monthly-compounded DCA calculation engine
│   └── tests/dcaCalculator.test.ts   # Unit tests for calculation & validation
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx              # Main calculator, chart/table, saved plans
│       │   └── plans/[id]/page.tsx   # Dynamic plan detail page
│       ├── components/               # Modular UI, form, chart, and table components
│       └── lib/                      # API client, formatting helpers, client validation
└── docker-compose.yml                # Optional local PostgreSQL container
```

---

## Prerequisites

- **Node.js** `>= 20` and **npm**
- **PostgreSQL** running locally on port `5432` (either installed directly or via Docker using `docker-compose.yml`)

---

## Setup & Run Instructions

### 1. Database Setup (PostgreSQL)

Choose either **Option A (Local PostgreSQL)** or **Option B (Docker)**:

- **Option A — Local PostgreSQL:** Ensure PostgreSQL is running and create a database named `dca_planner` (e.g., via pgAdmin 4 or `CREATE DATABASE dca_planner;`).
- **Option B — Docker Compose:**
  ```bash
  docker compose up -d
  ```

### 2. Backend Setup (`http://localhost:4000`)

```bash
cd backend
npm install
```

Copy the environment template and set your PostgreSQL credentials in `backend/.env` (never commit `.env`):

```bash
cp .env.example .env
# Edit backend/.env and update DATABASE_URL with your PostgreSQL username/password
```

Generate Prisma Client, run the database migration, and start the dev server:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

To run the backend unit tests:

```bash
npm test
```

### 3. Frontend Setup (`http://localhost:3000`)

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Health check endpoint | `200 OK` |
| `POST` | `/calculate` | Validates inputs and computes DCA summary + yearly breakdown | `200 OK` |
| `POST` | `/plans` | Validates inputs, computes DCA server-side, and saves plan to PostgreSQL | `201 Created` |
| `GET` | `/plans` | Retrieves all saved plans ordered by newest first | `200 OK` |
| `GET` | `/plans/:id` | Retrieves full details and yearly breakdown for a single plan | `200 OK` |
| `DELETE` | `/plans/:id` | Deletes a saved plan by ID | `200 OK` |

### Example Request (`POST /api/calculate`)

```json
{
  "initialLumpSum": 10000,
  "monthlyAmount": 5000,
  "durationYears": 10,
  "annualReturnRate": 8
}
```

### Example Validation Error (`400 Bad Request`)

Sent when any input is negative, zero where invalid (`monthlyAmount`, `durationYears`), non-integer (`durationYears`), or non-numeric:

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "monthlyAmount",
      "message": "Monthly investment amount must be greater than 0"
    }
  ]
}
```

### Example Not Found (`404 Not Found`)

```json
{
  "error": "Plan not found"
}
```

---

## AI Usage Log

- **Tools Used:** Gemini (Antigravity) for full-stack scaffolding, REST API/Prisma schema implementation, and Next.js + Recharts UI code; Nano Banana for initial UI layout mockups.
- **What AI Helped With:** Structuring the Express + Zod validation layer, implementing the monthly-compounded DCA engine with `0%` return handling, and building the responsive dashboard and `/plans/[id]` detail views.
- **Issues Caught & Fixed:** Initial UI mockups generated a placeholder user avatar/notification bell despite the no-login requirement, so those elements were removed in the implemented components; strict Zod `z.number()` rules were used instead of `z.coerce.number()` so empty strings and `null` are properly rejected with `400 Bad Request`; Prisma was pinned to v6 so `DATABASE_URL` configuration in `schema.prisma` remained compatible.
- **Manual Verification:** Reviewed all generated files, verified `.gitignore` excludes `.env`/`.env.local`, and tested calculation accuracy, invalid input rejection, and end-to-end PostgreSQL persistence.
