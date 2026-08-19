# FunTech Club — Club Carnival 2026

Interactive orientation-stall website for **FunTech Club**, built for **Club Carnival 2026** — our induction/orientation event for juniors and freshers.

Instead of flyers and posters, visitors register with their name, branch, and year, then play a set of small coding games. Every result is tied back to their profile, feeding a live leaderboard and a personal game history.

## Features

- 🎮 **Guess the Number** — win/lose number-guessing challenge with difficulty levels
- 🖥️ **Guess the Output** — multi-language (JS / Python / C++ / Java) code-reading challenge, 5 random questions per attempt from a pool of 10 per language
- 🐞 **Debug the Code** — live code editor (Monaco) with real execution via Judge0, 3 random buggy snippets per attempt, fix the code and run it to win
- ⌨️ **Speed Typing Test** — 30-second typing challenge with WPM/accuracy scoring and an all-time leaderboard
- ❓ **Quizzes** — a "teach" quiz (explains the concept on a wrong answer) and a lighter funny/trivia quiz
- ⭕ **Tic-Tac-Toe vs AI** — unbeatable minimax opponent
- 🔢 **Binary Flash Challenge** — quick binary/decimal conversion under a timer
- 📝 **Inline registration** — no separate login/sign-in flow; a quick name/branch/year prompt appears the first time someone starts a game in a session
- 🏆 **Leaderboard & history** — typing leaderboard and per-participant game history, all tied to a lightweight participant record (no accounts, no passwords)

## Tech stack

**Frontend:** React (Vite), React Router, Tailwind CSS, Framer Motion, Monaco Editor, Lucide icons
**Backend:** Node.js, Express, MongoDB (Mongoose)
**Code execution:** Judge0 CE (public instance) for the Debug Challenge, proxied through the backend
**Other:** dotenv, cors, express-validator, express-rate-limit

## Project structure

```
funtech-club-carnival/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/            # one page per game/route
│   │   ├── context/           # ParticipantContext
│   │   ├── services/           # api.js — all backend calls go through here
│   │   └── data/                # (legacy mock data, kept behind VITE_USE_MOCKS flag)
│   └── .env.example
├── server/                  # Express backend
│   ├── src/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── config/
│   │   └── seed/
│   │       └── seedData/       # JSON seed content (events, quiz questions, snippets, etc.)
│   └── .env.example
└── README.md
```

## Getting started

### Prerequisites

- Node.js 18+
- A MongoDB instance (local or MongoDB Atlas)

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/funtech-club-carnival.git
cd funtech-club-carnival
```

### 2. Backend setup

```bash
cd server
npm install
cp .env.example .env
# edit .env with your MongoDB URI and client origin
npm run seed     # populates the database with games, quiz questions, snippets, etc.
npm run dev       # starts the API on the port set in .env
```

**Backend `.env` variables:**

| Variable | Description |
|---|---|
| `PORT` | Port the API runs on (e.g. `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `CLIENT_ORIGIN` | Frontend URL, for CORS (e.g. `http://localhost:5173`) |
| `NODE_ENV` | `development` / `production` |

### 3. Frontend setup

```bash
cd client
npm install
cp .env.example .env
# set VITE_API_BASE_URL to match your running backend
npm run dev
```

**Frontend `.env` variables:**

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) |
| `VITE_USE_MOCKS` | Optional — `true` to run on local mock data if the backend/wifi is unavailable (demo-day fallback) |

### 4. Open the app

Visit `http://localhost:5173` — start any game, fill the quick details prompt on first play, and go.

## API overview

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/club` | Club info |
| GET | `/api/events` | List of events |
| POST | `/api/participants` | Register a participant, returns `participantId` |
| GET | `/api/game-history/:participantId` | A participant's play history |
| POST | `/api/game-history` | Log a completed game result |
| GET | `/api/leaderboard/typing` | Typing test leaderboard |
| POST | `/api/leaderboard` | Submit a typing score |
| GET | `/api/quiz-questions?type=teach\|funny` | Quiz questions |
| GET | `/api/debug-snippets?language=` | Debug challenge snippets (random 3) |
| POST | `/api/debug/run` | Runs submitted code via Judge0, returns stdout/stderr/status |
| GET | `/api/output-snippets?language=` | Guess-the-output snippets (random 5) |

## Notes

- Registration is intentionally **not** a login system — no passwords, no persistent accounts. It's a one-time details prompt per session, with a "Switch User" action to reset the laptop for the next person at the stall.
- Debug Challenge code execution uses the public Judge0 CE instance (`ce.judge0.com`) — no API key required, but no uptime guarantee, so the app includes timeouts and retry states around it.

## Contributing

This project was built for FunTech Club's internal use around Club Carnival 2026. Pull requests from club members are welcome — please open an issue first for anything beyond small fixes.

## License

MIT — feel free to reuse this for your own club's event.