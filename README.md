# Todo App — Full Stack

**Live demo:** [to-do-app-alpha-mocha.vercel.app](https://to-do-app-alpha-mocha.vercel.app) · API: [todo-api-ibkv.onrender.com](https://todo-api-ibkv.onrender.com/health)

> The API runs on a free Render instance that sleeps when idle, so the first request can take up to a minute. Every visitor gets their own guest account with sample tasks.

A to-do application with a React frontend and a NestJS REST API. Task data lives in PostgreSQL, and the change history of every task is stored in MongoDB.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Bulma, SCSS (BEM)
- **Backend:** NestJS 10, TypeScript, class-validator
- **Databases:** PostgreSQL via Prisma ORM (users and todos), MongoDB via Mongoose (audit log)

## Project structure

```
.
├── src/                 # React app
│   ├── api/             # API calls (todos, logs)
│   ├── components/      # UI components
│   ├── types/           # Shared TS types
│   └── utils/           # fetch client
└── backend/             # NestJS API
    ├── prisma/          # schema, migrations, seed
    ├── docker-compose.yml
    └── src/
        ├── todos/       # TodosModule: controller, service, DTOs, status rules
        ├── audit-log/   # Mongoose AuditLog schema + service
        ├── prisma/      # PrismaService
        └── common/      # global exception filter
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

If you use cloud databases (for example Neon or MongoDB Atlas), skip `docker compose` and put their connection strings in `.env`.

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

Real values are kept only in local `.env` files (git-ignored) and in the hosting dashboards — never in the repository.

## Deployment

- **Backend:** Render Blueprint ([render.yaml](render.yaml)) — builds `backend/`, runs `prisma migrate deploy`, health check on `/health`.
- **Frontend:** Vercel ([vercel.json](vercel.json)) with `VITE_API_URL` pointing to the API.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/todos?userId&status&priority&search&page&limit` | List todos with filters and pagination |
| POST | `/todos` | Create a todo |
| PATCH | `/todos/:id` | Update `title`, `status` or `priority` |
| PATCH | `/todos/bulk-status` | Change the status of all of a user's todos (one transaction) |
| DELETE | `/todos/:id` | Delete a todo |
| DELETE | `/todos/completed?userId` | Delete all of a user's `DONE` todos |
| GET | `/todos/:id/logs` | Change history of a todo |
| POST | `/users/demo` | Create a guest user with sample todos |
| GET | `/users/:id` | Get a user |
| GET | `/health` | Health check |

**Statuses:** `TODO`, `IN_PROGRESS`, `DONE`, `ARCHIVED`. Moving to a status that is not allowed returns `400`; for example, an `ARCHIVED` todo can only go back to `TODO`.

**Priorities:** `LOW`, `MEDIUM`, `HIGH`.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Vite dev server |
| `npm run build` | Type-check and build the app |
| `npm run lint` | Run Stylelint, Prettier and ESLint |
| `cd backend && npm run build` | Build the API |
