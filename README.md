# Arise Backend

REST API for **Arise — Get Fit or Die**. Express + TypeScript + Supabase + Gemini (free tier).

## Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 20+ |
| Framework | Express |
| Database / Auth | Supabase (PostgreSQL + Auth + Storage) |
| Image meal AI | Google Gemini 2.0 Flash (AI Studio, free) |
| Text meal AI | CalorieNinjas (free 10k/mo) → Gemini fallback |
| Validation | Zod |
| Tests | Vitest + Supertest |
| CI | GitHub Actions |

## Quick Start

### 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL Editor
3. Enable Email auth (and Google if needed) under Authentication → Providers
4. Create a Storage bucket `meal-images` (public read)
5. Copy **Project URL**, **anon key**, and **service role key**

### 2. API keys

| Key | Where | Purpose |
|-----|-------|---------|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) | Image + text meal estimation (free) |
| `CALORIENINJAS_API_KEY` | [CalorieNinjas](https://calorieninjas.com/api) | Text meal parsing (optional, free 10k/mo) |

### 3. Local run

```bash
cp .env.example .env
# Fill in SUPABASE_* and GEMINI_API_KEY

npm install
npm run dev
```

Server: `http://localhost:3001`  
Health: `GET /health`

## Auth Flow

The **frontend** signs users in via Supabase Auth (email/Google). All protected routes expect:

```
Authorization: Bearer <supabase_access_token>
```

Express verifies the JWT with Supabase — no custom signup/login endpoints.

## API Endpoints

### Auth
| Method | Path | Auth |
|--------|------|------|
| GET | `/api/auth/me` | Yes |

### Onboarding
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/onboarding/calculate` | Preview BMR/TDEE/macros (no save) |
| POST | `/api/onboarding/complete` | Save profile + targets |

### User
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/user/dashboard` | Daily summary |
| GET/PATCH | `/api/user/profile` | Profile |
| GET/PATCH | `/api/user/goals` | Calorie/macro targets |

### Workout
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/workout/plans` | Weekly plans + exercises |
| PUT | `/api/workout/plans/:dayOfWeek` | Upsert plan (0=Sun … 6=Sat) |
| POST | `/api/workout/plans/:planId/exercises` | Add exercise |
| PATCH/DELETE | `/api/workout/exercises/:id` | Edit/remove exercise |
| POST | `/api/workout/sessions/complete` | Log completed session |
| GET | `/api/workout/logs` | History (`?from=&to=`) |
| GET | `/api/workout/logs/:date` | Single day |

### Diet
| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/diet/meals` | List/create meals (`?date=`) |
| PATCH/DELETE | `/api/diet/meals/:id` | Edit/remove meal |
| GET | `/api/diet/daily-totals` | Aggregated macros vs goals |

### Meal Estimation
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/meal/estimate-from-image` | Gemini vision (10/day limit) |
| POST | `/api/meal/estimate-from-text` | CalorieNinjas → Gemini |
| GET | `/api/meal/usage` | Remaining image estimates today |

### Streak
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/streak` | Current/longest + milestones |
| GET | `/api/streak/calendar` | Heatmap (`?year=&month=` or `?from=&to=`) |

### Journal
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/journal` | Past entries |
| GET/PUT/DELETE | `/api/journal/:date` | Single day (YYYY-MM-DD) |

## Response Format

```json
{ "success": true, "data": { ... } }
{ "success": false, "error": { "message": "...", "code": "ERROR_CODE" } }
```

## Streak Rules

A day counts as **active** if the user:
- Logs at least one meal, **or**
- Completes a workout, **or**
- On a **rest day** (plan marked `is_rest_day`), writes a journal entry

Dates use the user's `timezone` from their profile.

## Deployment (Free Options)

### Render (recommended)
1. Push repo to GitHub
2. [Render](https://render.com) → New Web Service → connect repo
3. Use `render.yaml` in repo root (or set build: `npm install && npm run build`, start: `npm start`)
4. Add env vars from `.env.example`
5. Set `CORS_ORIGIN` to your frontend URL

**Note:** Render free tier spins down after inactivity (~30s cold start).

### Alternatives (also free tier)
| Platform | Free tier | Notes |
|----------|-----------|-------|
| [Fly.io](https://fly.io) | 3 shared VMs | Requires `fly.toml`, no spin-down |
| [Koyeb](https://koyeb.com) | 1 nano service | Similar to Render |
| [Railway](https://railway.app) | $5 credit/mo | Not permanently free |

## Scripts

```bash
npm run dev          # Hot reload
npm run build        # Compile to dist/
npm start            # Production
npm test             # Unit + integration tests
npm run typecheck    # TypeScript check
```

## Project Structure

```
server/
├── server.ts                 # Express entry
├── supabase/migrations/      # SQL schema
└── src/
    ├── routes/               # REST routes
    ├── controllers/          # Request handlers
    ├── services/             # Business logic
    ├── middleware/           # Auth, validation, rate limits
    ├── db/queries/           # Supabase queries
    ├── types/                # TypeScript types
    └── utils/                # Formulas, converters, helpers
```

## Regenerating DB Types

After schema changes:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts
```

Then re-add `Relationships: []` to each table if needed (or use Supabase CLI linked project).
