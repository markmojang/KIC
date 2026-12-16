# DCA Planner & Saver

Full-stack Dollar-Cost Averaging (DCA) investment planning web application (KIC Software Engineer Recruitment 2027 — Round 2).

## Tech Stack & Rationale

- **Frontend — Next.js (App Router), TypeScript, Tailwind CSS:** fast responsive UI and Commonly used
- **Backend — Express.js, TypeScript, Zod:** Lightweight REST API sharing TypeScript across the stack and simple to use
- **Database — PostgreSQL + Prisma ORM:** Structured relational storage suited for financial data, with Prisma handling schema migrations and type-safe CRUD queries cleanly.

## Setup & Run Instructions

### Prerequisites
- Node.js `>= 20` and npm
- PostgreSQL running locally on port `5432` 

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

Used **Gemini (Antigravity)** for tech stack planning, scaffolding, and API/UI coding, and **Nano Banana** for UI mockups. The initial AI output included a login avatar despite no auth requirement and defaulted to USD (`$`) without plan editing, which I fixed to THB (`฿`) with `PUT /api/plans/:id`