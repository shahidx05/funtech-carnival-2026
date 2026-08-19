# FunTech Club — Backend (Phase 2)

Node.js + Express + MongoDB backend for the FunTech Club website.

---

## Prerequisites

- Node.js ≥ 18
- MongoDB running locally (default: `mongodb://localhost:27017`) **or** a MongoDB Atlas connection string

---

## Setup

### 1. Install dependencies

```bash
cd server
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/funtech
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 3. Seed the database

Populates all 6 collections with the same data that Phase 1 used as mocks.

```bash
npm run seed
```

Expected output:
```
🌱  Connecting to MongoDB…
✅  Connected: localhost

  ✔ clubs                → 1 document
  ✔ events               → 6 documents
  ✔ leaderboardentries   → 8 documents
  ✔ quizquestions        → 14 documents
  ✔ debugsnippets        → 12 documents
  ✔ outputsnippets       → 13 documents

🎉  Seeding complete!
```

### 4. Start the dev server

```bash
npm run dev
```

Server starts at `http://localhost:5000`.

---

## API Endpoints

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/club` | Club info (single document) |
| GET | `/api/events` | All events, sorted by date asc |
| GET | `/api/leaderboard?limit=20` | Top scores, sorted by wpm desc |
| POST | `/api/leaderboard` | Submit a score (rate-limited: 5/min/IP) |
| GET | `/api/quiz-questions?type=teach\|funny` | Quiz questions, optionally filtered by type |
| GET | `/api/debug-snippets?language=JavaScript` | Debug snippets, optionally filtered by language |
| GET | `/api/output-snippets?language=Python` | Output snippets, optionally filtered by language |

### POST `/api/leaderboard` — request body

```json
{
  "name": "Priya S.",
  "wpm": 98,
  "accuracy": 97
}
```

**Validation rules:**
- `name` — required, max 20 chars, HTML tags stripped
- `wpm` — integer 0–300 (above 300 is rejected as implausible)
- `accuracy` — float 0–100

**Rate limit:** 5 requests per minute per IP. Returns `429` with a message if exceeded.

---

## curl Examples

```bash
# Health check
curl http://localhost:5000/api/health

# Get club info
curl http://localhost:5000/api/club

# Get events
curl http://localhost:5000/api/events

# Get leaderboard (top 10)
curl "http://localhost:5000/api/leaderboard?limit=10"

# Submit a score
curl -X POST http://localhost:5000/api/leaderboard \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","wpm":75,"accuracy":92}'

# Get teach quiz questions
curl "http://localhost:5000/api/quiz-questions?type=teach"

# Get JavaScript debug snippets
curl "http://localhost:5000/api/debug-snippets?language=JavaScript"

# Get Python output snippets
curl "http://localhost:5000/api/output-snippets?language=Python"
```

---

## Frontend Integration

The frontend `src/services/api.js` is already updated for Phase 2. It reads
the backend URL from the `VITE_API_URL` environment variable (defaults to
`http://localhost:5000/api`).

Add to `club carnival/.env` (create if it doesn't exist):

```env
VITE_API_URL=http://localhost:5000/api
```

Then run both servers concurrently:

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd "club carnival" && npm run dev
```

---

## Security Notes

- `correctIndex` and `bugLine` are returned directly in quiz/snippet responses for the stall demo. To harden later: strip them from GET responses and validate answers server-side in a POST endpoint.
- CORS is restricted to `CLIENT_ORIGIN` (not `*`).
- Request body is capped at 10 KB.
- The leaderboard POST is rate-limited at 5 requests/minute/IP.

---

## Project Structure

```
server/
  src/
    models/          Mongoose schemas
    controllers/     Route handlers
    routes/          Express routers
    middleware/      errorHandler, rateLimiter
    config/db.js     MongoDB connection
    seed/
      seed.js        Seed runner
      seedData/      JSON files (one per collection)
    app.js           Express app
    server.js        Entry point
  .env.example
  package.json
```
