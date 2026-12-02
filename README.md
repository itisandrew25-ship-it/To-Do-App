# Todo App — Full Stack

[![CI](https://github.com/itisandrew25-ship-it/To-Do-App/actions/workflows/test.yml/badge.svg)](https://github.com/itisandrew25-ship-it/To-Do-App/actions/workflows/test.yml)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-4169E1?logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)

**Live demo:** [to-do-app-alpha-mocha.vercel.app](https://to-do-app-alpha-mocha.vercel.app) · **API:** [todo-api-ibkv.onrender.com](https://todo-api-ibkv.onrender.com/health)

> The API runs on a free Render instance that sleeps when idle, so the first request can take up to a minute. Every visitor gets their own guest account with sample tasks, so you can try anything without affecting other users.

A to-do application with a React + TypeScript frontend and a NestJS REST API. Tasks are stored in PostgreSQL, and the full change history of every task is stored in MongoDB.

## Features

- Create, rename and delete tasks.
- Four statuses: `TODO`, `IN_PROGRESS`, `DONE` and `ARCHIVED`, with server-side transition rules.
- Three priorities: `LOW`, `MEDIUM` and `HIGH`. Click a priority chip to change it.
- Filter tasks by status and clear all completed tasks in one click.
- Toggle the status of all tasks at once in a single database transaction.
- Per-task change history (audit log), shown as a timeline.
- Guest account per visitor: no sign-up and isolated data.
- Responsive layout for desktop, tablet and phone. On touch devices the action buttons are always visible.
- Loading states, error toasts and a "waking up the server" notice on cold start.

## Architecture

```mermaid
flowchart LR
  UI["React + Vite<br/>(Vercel)"] -->|REST / JSON| API["NestJS API<br/>(Render)"]
  API -->|Prisma| PG[("PostgreSQL<br/>users, todos")]
  API -->|Mongoose| MG[("MongoDB<br/>audit log")]
```

## Technical highlights

- **Validation:** every request body and query is validated by DTOs with `class-validator`. A global `ValidationPipe` uses `whitelist`, `forbidNonWhitelisted` and `transform`.
- **Status rules:** status transitions live in one place, `todo-status.transitions.ts`. A transition that is not allowed returns `400`.
- **Transactions:** the bulk status update runs inside a Prisma interactive `$transaction`, so it changes either all the todos or none of them.
- **Error handling:** a global exception filter maps Prisma errors to HTTP codes:

  | Prisma error | HTTP status |
  | --- | --- |
  | `P2025` (record not found) | `404` |
  | `P2002` (unique constraint) | `409` |
  | `P2003` (foreign key) | `400` |

  Every error response has the same JSON shape.
- **Audit log:** writes to MongoDB are best-effort. If logging fails, the error is logged and the main operation still succeeds.
- **Typed frontend:**
  - a small `fetchClient` with an `ApiError` class;
  - shared types for statuses and priorities;
  - no `any`;
  - every request resets its loading state in `.finally`.
- **Security:**
  - secrets live only in git-ignored `.env` files and the hosting dashboards;
  - the repository contains only `.env.example` placeholders;
  - CORS is limited to the configured origins.
- **CI:** GitHub Actions lints and type-checks the frontend and builds both the frontend and the backend on every push.

## Status transitions

| From | Allowed to |
| --- | --- |
| `TODO` | `IN_PROGRESS`, `DONE`, `ARCHIVED` |
| `IN_PROGRESS` | `TODO`, `DONE`, `ARCHIVED` |
| `DONE` | `TODO`, `IN_PROGRESS`, `ARCHIVED` |
| `ARCHIVED` | `TODO` |

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Bulma, SCSS (BEM), Font Awesome
- **Backend:** NestJS 10, TypeScript, class-validator
- **Databases:** PostgreSQL via Prisma ORM, MongoDB via Mongoose
- **Tooling:** ESLint, Prettier, Stylelint, GitHub Actions
- **Hosting:** Vercel (frontend), Render (API), Neon (PostgreSQL), MongoDB Atlas

## Project structure

```
.
├── src/                      # React app
│   ├── api/                  # API calls (todos, users)
│   ├── components/           # UI components
│   ├── styles/               # SCSS (BEM), responsive rules
│   ├── types/                # Shared TS types
│   └── utils/                # fetch client
├── backend/                  # NestJS API
│   ├── prisma/               # schema, migrations, seed
│   ├── docker-compose.yml    # local PostgreSQL + MongoDB
│   └── src/
│       ├── todos/            # controller, service, DTOs, status rules
│       ├── users/            # guest accounts with sample todos
│       ├── audit-log/        # Mongoose AuditLog schema + service
│       ├── prisma/           # PrismaService
│       ├── common/           # global exception filter
│       └── health.controller.ts
├── .github/workflows/        # CI
├── render.yaml               # Render Blueprint (API)
└── vercel.json               # Vercel config (frontend)
```

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env          # set DATABASE_URL and MONGO_URI
docker compose up -d          # optional: local PostgreSQL + MongoDB
npm install
npx prisma migrate dev
npx prisma db seed            # optional: creates a user with id = 1
npm run start:dev             # http://localhost:3000
```

If you use cloud databases, such as Neon or MongoDB Atlas, skip `docker compose` and put their connection strings in `.env`.

### 2. Frontend

```bash
cp .env.example .env          # VITE_API_URL=http://localhost:3000
npm install
npm start                     # http://localhost:5173
```

## Environment variables

| Where | Variable | Description |
| --- | --- | --- |
| backend | `DATABASE_URL` | PostgreSQL connection string |
| backend | `MONGO_URI` | MongoDB connection string |
| backend | `CORS_ORIGIN` | Allowed frontend origins, comma-separated |
| frontend | `VITE_API_URL` | Base URL of the API |

## Deployment

- **Backend:** Render Blueprint ([render.yaml](render.yaml)). It builds `backend/`, runs `prisma migrate deploy` and uses `/health` as the health check.
- **Frontend:** Vercel ([vercel.json](vercel.json)), with `VITE_API_URL` pointing to the API.

Both redeploy automatically on every push to `main`.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/todos?userId&status&priority&search&page&limit` | List todos with filters and pagination |
| POST | `/todos` | Create a todo |
| PATCH | `/todos/:id` | Update `title`, `status` or `priority` |
| PATCH | `/todos/bulk-status` | Change the status of all of a user's todos in one transaction |
| DELETE | `/todos/:id` | Delete a todo |
| DELETE | `/todos/completed?userId` | Delete all of a user's `DONE` todos |
| GET | `/todos/:id/logs` | Change history of a todo |
| POST | `/users/demo` | Create a guest user with sample todos |
| GET | `/users/:id` | Get a user |
| GET | `/health` | Health check |

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Vite dev server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint-js` | Run ESLint |
| `npm run lint-css` | Run Stylelint |
| `npm run lint` | Format the code with Prettier, then run all linters |
| `cd backend && npm run build` | Build the API |

## Author

**Andrii Valchuk**: [GitHub](https://github.com/itisandrew25-ship-it)
