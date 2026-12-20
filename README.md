# Exam Seating System

[Live demo](https://exam-seating-system-nen3vii6i-gayatri-projects2.vercel.app/)

Exam administrators can turn course rosters and classroom layouts into saved seating plans. The system checks room availability and capacity, then alternates between courses while assigning students to seats.

## Features

- Sign in with JWT authentication. Only an authenticated exam admin can register another account.
- Manage courses and student records. Add students individually or import a spreadsheet.
- Set up classrooms and seats, schedule exams, and review seating from the exam detail page.
- See how many seats are missing when capacity falls short. Add a room and retry generation.
- Manage exam-specific seating rules. The current allocator reports active rules but does not enforce custom constraints.

## Architecture and stack

```text
React + React Router (Vite build on Vercel)
                |
                | HTTPS /api requests with a bearer token for protected routes
                v
Node.js + Express (Render)
                |
                | Prisma Client
                v
PostgreSQL (Neon)
```

The client in [frontend/frontend](frontend/frontend) handles navigation and calls the API through [api.jsx](frontend/frontend/api.jsx). The [Express server](Backened/app.js) mounts routes under `/api`. Middleware checks authentication and roles on protected endpoints. Controllers coordinate requests, services implement allocation and data access, and Prisma maps the [database models](Backened/prisma/schema.prisma) to PostgreSQL.

## How seating is allocated

1. Open an exam and select **Generate Seating**. The service loads eligible students in roll-number order. If the exam has linked courses, it limits the roster to those courses. Otherwise, all eligible students are considered.
2. Find active seats in active classrooms. Exclude rooms selected for overlapping exams and prioritize rooms already selected for this exam. Order seats by row and column within each room.
3. Compare the roster with available capacity. If there are too few seats, return the shortfall before saving a plan.
4. Group students by course. Take one student from each nonempty group per round and assign the resulting sequence to the available seats. Consecutive students can share a course when other groups run out.
5. Recheck room conflicts and save the plan, room selections, and allocations in a database transaction. Review the assignments on the exam page.

See the [allocation service](Backened/src/services/seatingPlanService.js) and [plan controller](Backened/src/controllers/seatingPlanController.js).

## Local setup

Use Node.js 22.12+ or 24 LTS, npm, and an isolated PostgreSQL database. Start both terminals at the repository root.

### 1. Configure the API

Create `Backened/.env` locally. Set `DATABASE_URL` to the connection string for your development database and `JWT_SECRET` to a fresh random secret. The optional `PORT` defaults to `5000`. Keep these values out of Git and the frontend.

For a new, empty development database, run the following from the first terminal.

```sh
cd Backened
npm ci
npx prisma generate
npx prisma db push
npm start
```

The checked-in migration history targets SQLite. Use the current PostgreSQL schema for this fresh setup. Do not run these setup commands against production. A request to `http://localhost:5000/` should return `OK`.

### 2. Provision a local administrator

A fresh database has no login. Registration requires an existing admin. For local development, generate a bcrypt hash for a unique test password using the backend's installed `bcrypt` package. Run `npx prisma studio` from `Backened` in a separate terminal connected to the development database. Create a User with a full name, email, username, and the hash in the password field. Keep the default `EXAM_ADMIN` role and `ACTIVE` status. Close Studio after saving. Never store the plaintext password in the database.

### 3. Start the frontend

```sh
cd frontend/frontend
npm ci
npm run dev
```

Open the URL printed by Vite and sign in with the local account. The API defaults to `http://localhost:5000/api`. To use another development API, set `VITE_API_BASE_URL` in `frontend/frontend/.env` with the `/api` suffix. Vite exposes this value to browsers.

## Deployment

| Service | Configuration |
| --- | --- |
| Vercel | Root `frontend/frontend`, build `npm run build`, output `dist`. Set `VITE_API_BASE_URL` to the Render API URL ending in `/api` before building. |
| Render | Root `Backened`. Install dependencies and generate Prisma Client with `npm ci && npx prisma generate`. Start with `npm start`. Configure `DATABASE_URL` and `JWT_SECRET` on the server. |
| Neon | Hosts the PostgreSQL database used by the Express API. |

The [Vercel rewrite](frontend/frontend/vercel.json) serves the React entry point on direct requests to routes such as `/students` and `/exams/:id`, so React Router can handle page refreshes.
