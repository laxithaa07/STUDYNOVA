# STUDYNOVA - Your Personal Intelligent Learning Universe

A **Smart Study Planner** built with the **MERN stack** (MongoDB Atlas, Express, React, Node). Students register, log in, plan study sessions, get in-app reminders (Due Now / Overdue), focus with a timer and track their progress. Every student sees **only their own** data.

> Capstone project: *Build a Smart Study Planner using the MERN Stack*.

---

## 1. Objectives

- Apply MERN concepts: REST APIs, Mongoose schemas, React components, hooks and routing.
- Protect user data with **bcrypt** password hashing and **JWT** authentication.
- Connect React to Express using the **Fetch API** (async/await) and `.env` files.
- Use AI tools responsibly and document how the output was checked (see section 14).

## 2. Features

**Required (from the project brief)**
- Register, login, logout; protected pages
- Add, view, edit, delete study sessions (subject, topic, date, duration, reminder time, status, notes)
- Mark a session Completed / back to Pending
- Dashboard with today's sessions, **Due Now** and **Overdue** labels, and a daily progress summary (completed vs total, minutes completed)
- Form validation (client **and** server)

**Extra features**
- Reminder centre: `UPCOMING`, `DUE NOW`, `OVERDUE`, `COMPLETED`, recalculated from the current time every 30 seconds
- Overlap warning when two sessions on the same day clash
- Monthly study calendar with completed/pending markers
- Subjects with automatic distinctive colours and per-subject statistics
- Analytics drawn with **pure CSS/SVG** (no chart library): daily minutes, weekly activity, subject distribution donut, completed vs pending, weekly productivity %, consistency
- Focus mode: 25-minute timer, 5-minute break, start/pause/reset, complete session
- Learning streaks (current, best, weekly consistency) computed from calendar dates
- Productivity insights from real data (most productive subject, weekly time, most consistent day, free study slots). **No AI API is used**; all calculations are plain JavaScript.

### How reminder status works
| Status | Meaning |
|---|---|
| UPCOMING | Pending and the reminder time has not arrived |
| DUE NOW | Pending, reminder time has arrived, and the session window (start + duration) is still open |
| OVERDUE | Pending and the session window has passed |
| COMPLETED | Marked completed |

The **reminder time is the time the session starts**.

## 3. Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite 5, React Router DOM 6, plain CSS, Fetch API, React Hooks |
| Backend | Node.js (18.11+), Express 4, Mongoose 8, jsonwebtoken, **bcryptjs**, dotenv, cors |
| Database | MongoDB Atlas |

`bcryptjs` is the pure-JavaScript implementation of the bcrypt algorithm. It installs on Windows without C++ build tools, which avoids the most common beginner install error. No other libraries (no chart, email, SMS or upload packages) are used.

## 4. Folder structure

```
STUDYNOVA/
├── client/
│   ├── public/                 favicon, SPA redirect files
│   ├── src/
│   │   ├── components/         reusable UI (cards, charts, forms, layout)
│   │   ├── pages/              Landing, Login, Register, Dashboard, Schedule,
│   │   │                       SessionFormPage (add/edit), Calendar, Subjects,
│   │   │                       Analytics, Insights, Focus
│   │   ├── context/            Auth, Sessions, Toast providers
│   │   ├── hooks/              useNow, useApi, useFocusTimer, ...
│   │   ├── services/           Fetch API wrappers (api, auth, sessions, analytics)
│   │   ├── utils/              dates, reminders, streaks, insights, validation ...
│   │   └── styles/             CSS (tokens, base, components, layout, pages, responsive)
│   ├── test/                   unit tests for the logic in utils/
│   └── .env.example
├── server/
│   ├── config/                 env.js, db.js (MongoDB connection)
│   ├── controllers/            auth, sessions, analytics
│   ├── middleware/             auth (JWT), error handler, ObjectId check, rate limit
│   ├── models/                 User, StudySession
│   ├── routes/
│   ├── utils/                  validators, date helpers, analytics maths, overlap
│   ├── scripts/seedDemo.js     optional demo data
│   ├── test/                   unit tests
│   ├── .env.example
│   └── server.js
├── .gitignore
└── README.md
```

## 5. MongoDB Atlas setup (step by step)

1. Create a free account at <https://www.mongodb.com/cloud/atlas> and sign in.
2. **Create a cluster** (choose the free **M0** tier, any region).
3. **Database Access** -> *Add New Database User* -> choose *Password* authentication. Pick a username and a password (use letters and numbers to avoid special characters) and give it *Read and write to any database*.
4. **Network Access** -> *Add IP Address* -> *Add Current IP Address*. (While learning you may use `0.0.0.0/0`; for deployment you will need it so the host can connect.)
5. **Database** -> *Connect* -> *Drivers* -> copy the connection string. It looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<username>` and `<password>` with yours and add the database name **before** the `?`:
   `mongodb+srv://myuser:mypass123@cluster0.xxxxx.mongodb.net/studynova?retryWrites=true&w=majority`
   If your password contains characters such as `@`, `#` or `/`, URL-encode them (`@` becomes `%40`).
7. Paste it as `MONGO_URI` in `server/.env` (next section). The collections are created automatically on first use.

## 6. Environment configuration

Copy the example files and fill them in. **Never commit `.env`.**

**Windows CMD**
```
cd server
copy .env.example .env
cd ..\client
copy .env.example .env
```
**PowerShell / macOS / Linux**
```
cd server; cp .env.example .env; cd ../client; cp .env.example .env
```

`server/.env`
```
PORT=5000
MONGO_URI=YOUR_MONGODB_ATLAS_CONNECTION_STRING
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
CLIENT_URL=http://localhost:5173
```
Generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`client/.env`
```
VITE_API_URL=http://localhost:5000/api
```

If `MONGO_URI` or `JWT_SECRET` is missing or still a placeholder, the server stops with a clear message instead of starting. It only prints "MongoDB connected" after a real connection succeeds.

## 7. Install and run

Open **two terminals** (VS Code: Terminal -> New Terminal, then the split button).

**Terminal 1 - backend**
```
cd server
npm install
npm run dev
```
Expect: `MongoDB connected: ...` then `StudyNova API running on http://localhost:5000`.

**Terminal 2 - frontend**
```
cd client
npm install
npm run dev
```
Open <http://localhost:5173>.

Requires Node.js 18.11 or newer (`node -v`). `npm run dev` on the server uses Node's built-in `--watch` (no nodemon needed). Use `npm start` for a plain run.

## 8. Test account

- **Easiest:** click *Get started* and register your own account.
- **Demo data (optional):** with the backend configured, run `cd server` then `npm run seed`. It creates
  - Email: `demo@studynova.app`
  - Password: `Demo@1234`

  plus about 24 realistic sessions around today's date so every screen has data. It refuses to run when `NODE_ENV=production`.

Password rules: at least 8 characters with a letter and a number.

## 9. API documentation

Base URL: `http://localhost:5000/api`. Responses are JSON: `{ "success": true, "message": "...", "data": { ... } }` or `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`.
Private routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Description | Success |
|---|---|---|---|---|
| GET | `/health` | no | Server and database status | 200 |
| POST | `/auth/register` | no | `{ name, email, password, confirmPassword }` | 201 |
| POST | `/auth/login` | no | `{ email, password }` -> `{ token, user }` | 200 |
| GET | `/auth/me` | yes | Current user | 200 |
| POST | `/sessions` | yes | Create a session | 201 |
| GET | `/sessions` | yes | List own sessions. Optional query: `status`, `subject`, `date`, `from`, `to` | 200 |
| GET | `/sessions/:id` | yes | One session | 200 |
| PUT | `/sessions/:id` | yes | Update a session | 200 |
| DELETE | `/sessions/:id` | yes | Delete a session | 200 |
| PATCH | `/sessions/:id/status` | yes | `{ "status": "Completed" \| "Pending" }` | 200 |
| GET | `/analytics/daily` | yes | Today's summary + last `days` (default 7). Query `today=YYYY-MM-DD`, `days` | 200 |
| GET | `/analytics/weekly` | yes | Mon-Sun week, productivity, consistency, 4-week trend | 200 |
| GET | `/analytics/subjects` | yes | Per-subject statistics and share | 200 |

Session body:
```json
{ "subject": "Mathematics", "topic": "Eigenvalues", "studyDate": "2026-12-22",
  "duration": 45, "reminderTime": "18:30", "notes": "Chapter 5", "status": "Pending" }
```
Create/update responses also include `data.overlaps` (sessions that clash in time).

Status codes: `400` validation / bad ObjectId, `401` missing or invalid token / wrong login, `403` session belongs to another user, `404` not found, `409` duplicate email, `429` too many login attempts, `500` server error.

### Postman quick test
1. `POST /auth/register` -> copy `data.token`.
2. In Postman *Authorization* tab choose **Bearer Token** and paste it.
3. `POST /sessions`, `GET /sessions`, `PUT`, `PATCH .../status`, `DELETE`.
4. Register a second user and try the first user's session ID: you should get **403**.

## 10. Database schema

**User**
| Field | Type | Rules |
|---|---|---|
| name | String | required, 2-50 chars |
| email | String | required, unique, lowercase, valid format |
| password | String | required, bcrypt **hash**, hidden from queries and JSON |
| createdAt / updatedAt | Date | automatic timestamps |

**StudySession**
| Field | Type | Rules |
|---|---|---|
| subject | String | required, max 60 |
| topic | String | required, max 120 |
| studyDate | Date | required (calendar date stored at 00:00 UTC) |
| duration | Number | required, whole number, 1-1440 |
| reminderTime | String | required, `HH:MM` 24-hour |
| status | String | `Pending` (default) / `Completed` |
| notes | String | optional, max 500 |
| user | ObjectId -> User | required, indexed |
| createdAt / updatedAt | Date | automatic |

Indexes: `{user, studyDate, reminderTime}`, `{user, status}`, unique `email`.

## 11. Security practices

- Passwords hashed with bcrypt (cost 12); plain text is never stored or returned.
- JWT (7-day expiry) verified on every private request; unknown users are rejected.
- Every session query checks ownership (`403` otherwise); ObjectIds are validated.
- Input type-checked and validated on the server (also blocks NoSQL-injection style objects).
- Generic "Invalid email or password" message; basic rate limiting on login/register.
- CORS limited to `CLIENT_URL`; request body limited to 10 KB; security headers set.
- Secrets live only in `.env` (git-ignored).

## 12. Testing

**Automated logic tests** (no database needed):
```
cd server && npm test
cd client && npm test
```
They cover date handling, validation, overlap detection, analytics maths, reminder status, streaks (including month/year boundaries), insights and free-slot detection.

**Manual checklist** (do this once the app runs and take your screenshots):
1. Register, log out, log in; refresh the page (you must stay logged in).
2. Create sessions: one earlier today (should show *Overdue*), one starting now (*Due Now*), one later (*Upcoming*).
3. Edit, complete, un-complete and delete a session.
4. Create two overlapping sessions and check the warning.
5. Register a second account and confirm it cannot see the first account's data.
6. Open Calendar, Subjects, Analytics, Insights and Focus mode.
7. Resize the browser (or use DevTools device mode) to check mobile layout.

## 13. GitHub upload and deployment

**GitHub**
```
git init
git add .
git commit -m "STUDYNOVA smart study planner"
git branch -M main
git remote add origin https://github.com/<your-username>/STUDYNOVA.git
git push -u origin main
```
Check on GitHub that `.env` and `node_modules` are **not** uploaded.

**Deploy the backend (Render, free tier)**
1. New -> Web Service -> connect the GitHub repo. *Root directory:* `server`. *Build command:* `npm install`. *Start command:* `npm start`.
2. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL, added after step below), `NODE_ENV=production`.
3. In Atlas *Network Access* allow `0.0.0.0/0` so Render can connect.
4. Check `https://<your-api>.onrender.com/api/health`.

**Deploy the frontend (Vercel or Netlify, free tier)**
1. Import the repo. *Root directory:* `client`. Build command `npm run build`, output `dist`.
2. Environment variable: `VITE_API_URL=https://<your-api>.onrender.com/api` (set it **before** building).
3. Copy the final frontend URL into the backend's `CLIENT_URL` and redeploy the backend.
4. The `client/vercel.json` and `client/public/_redirects` files make page refreshes work on Vercel/Netlify.

Free Render services sleep when idle, so the first request after a pause can take about 30-60 seconds.

## 14. AI tools and responsible use (required for submission)

The brief asks for at least three AI-assisted tasks, the prompts used, and a note on how the output was checked. **Replace the "What I changed or checked" column with your own honest notes** after you have run and reviewed the code; the examples below are suggestions of what to verify.

| # | Task | Prompt used (shortened) | What I changed or checked |
|---|---|---|---|
| 1 | Code generation | "Act as a senior MERN developer and build STUDYNOVA, a Smart Study Planner with JWT auth, Mongoose models, REST APIs and a React frontend..." (full master prompt kept in my notes) | *Write here: e.g. which files you read, what you edited.* |
| 2 | Debugging | *Paste the error message and prompt you used.* | *Write here.* |
| 3 | Documentation | "Write a README with setup steps, env variable names, API endpoints and schema." | *Write here: e.g. checked every command on a clean folder.* |

Suggested checks: run every endpoint in Postman, try invalid input, try one user reading another user's session, read the code you submit and be ready to explain it.

## 15. Screenshots

Add 4-6 screenshots to a `screenshots/` folder and reference them here:

```
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Add session](screenshots/add-session.png)
![Analytics / progress summary](screenshots/analytics.png)
```

## 16. Troubleshooting

| Problem | Fix |
|---|---|
| `MONGO_URI is not set` | Create `server/.env` from `.env.example` and paste your Atlas string |
| `rejected the username or password` | Check the Atlas database user; URL-encode special characters in the password |
| `Could not reach MongoDB Atlas` | Add your IP in Atlas *Network Access* |
| Page shows "Cannot reach the StudyNova server" | Start the backend; check `VITE_API_URL`; restart `npm run dev` after editing `.env` |
| `Port 5000 is already in use` | Change `PORT` in `server/.env` and update `VITE_API_URL` |
| CORS error in browser console | `CLIENT_URL` must exactly match the frontend address (no trailing slash) |

## License

Educational project. Use and adapt it for your own learning.
