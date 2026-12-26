# CodeRoom

CodeRoom is an AI-powered real-time collaborative coding platform. It combines a React/Vite Monaco editor, Express REST and Socket.IO services, MongoDB-backed users and rooms, Judge0-compatible code execution, and Gemini error explanations.

## Problem statement

Teams and learners need a shared coding environment that combines collaboration, execution feedback, and beginner-friendly debugging in one workflow.

## Objectives

- Provide authenticated collaborative rooms.
- Synchronize code and language selection in real time.
- Execute code through a Judge0-compatible API.
- Explain execution errors with Gemini without automatically changing source.
- Keep room and AI interactions authenticated and scoped to room membership.

## Key features

- Registration, login, JWT authentication, protected APIs, and logout.
- Room creation, six-character room codes, joining, and Socket.IO presence.
- Monaco editor with real-time code/language synchronization.
- Judge0-compatible execution output and error reporting.
- Gemini structured explanations and explicit Apply Fix confirmation.
- MongoDB-backed room membership fallback and room source persistence.

## Technology stack

- Frontend: React, Vite, HTML5, CSS3, JavaScript, Monaco Editor
- Backend: Node.js, Express, REST APIs, JWT, bcrypt
- Database: MongoDB Atlas/Mongoose
- Real-time: Socket.IO
- AI: Google Gemini
- Execution: Judge0-compatible OnlineCompiler.io API
- Planned production hosts: Vercel (frontend), Render (backend), MongoDB Atlas

## Architecture

```mermaid
flowchart LR
  Browser[React/Vite Frontend] -->|REST/JSON| API[Express Backend]
  Browser -->|Socket.IO| API
  API -->|Mongoose| Mongo[(MongoDB Atlas)]
  API -->|JWT verify| API
  API -->|Submission/poll| Judge0[Judge0-compatible API]
  API -->|Prompt/JSON| Gemini[Google Gemini API]
  API -->|Room/AI broadcasts| Browser
```

The frontend sends authenticated REST requests for registration, login, execution, and AI explanation. The same frontend opens authenticated Socket.IO connections for room membership and real-time code/language/execution/AI updates. The backend validates JWTs and room membership, stores durable room records in MongoDB, and calls external execution/AI services.

Judge0 flow:

1. Frontend sends source/language to protected execution API.
2. Backend submits to Judge0-compatible API.
3. Backend polls submission status.
4. Backend returns normalized output/status/errors.
5. Frontend shows output and broadcasts execution updates to the room.

Gemini flow:

1. Frontend sends source/language/error/room only after execution error.
2. Backend validates JWT and room membership.
3. Backend prompts Gemini for structured JSON.
4. Backend validates and broadcasts the explanation.
5. Frontend requires explicit Review Fix/Apply Fix approval before editor replacement.

## Repository structure

```text
backend/
  src/
    config/
    controllers/
    middleware/
    models/
    routes/
    sockets/
    utils/
  test/
  .env.example
  render.yaml
frontend/
  src/
    components/
    pages/
    services/
  vercel.json
screenshots/
```

## Database models

- `User`: full name, unique email, bcrypt password, timestamps.
- `Room`: unique room code, language, source, member ObjectIds, timestamps.

## REST API endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | No | Service health |
| POST | `/api/auth/register` | No | Register user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Bearer JWT | Current user |
| POST | `/api/execution` | Bearer JWT | Execute code |
| POST | `/api/ai/explain` | Bearer JWT | Explain room execution error |

## Socket.IO events

Client to server: `room:create`, `room:join`, `room:leave`, `code:update`, `language:update`, `execution:update`.

Server to client: `room:user-joined`, `room:user-left`, `code:update`, `language:update`, `execution:update`, `ai:explanation`.

## Local installation

Requirements: Node.js 20.19+ and npm.

```powershell
cd backend
npm install
copy .env.example .env
npm start

cd ../frontend
npm install
copy .env.example .env
npm run dev -- --host 0.0.0.0
```

Configure real values locally. Never commit `.env`.

## Environment variables

Backend:

- `PORT`
- `FRONTEND_URL`
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `GEMINI_API_KEY`
- `GEMINI_MODEL`
- `JUDGE0_API_URL`
- `JUDGE0_API_KEY`

Frontend:

- `VITE_API_URL`
- `VITE_GOOGLE_OAUTH_URL` (optional; Google login may require additional backend implementation)

## Testing

```powershell
cd backend
npm test

cd ../frontend
npm test
npm run build
npm run lint
```

No claim is made for integrations that have not been executed successfully.

## Render backend preparation

`backend/render.yaml` is included as a blueprint reference.

Render configuration:

- Repository: this repository
- Root directory: `backend`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/health`
- Set `FRONTEND_URL`, `MONGODB_URI`, `GEMINI_API_KEY`, and `JUDGE0_API_KEY` in Render environment settings.
- Generate or securely set `JWT_SECRET`.
- Restrict MongoDB Atlas network access appropriately and configure an Atlas database user.

The backend listens on `process.env.PORT` and must permit the deployed Vercel origin in CORS/Socket.IO.

## Vercel frontend preparation

`frontend/vercel.json` includes SPA fallback rewriting.

Vercel configuration:

- Project root: `frontend`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to the Render HTTPS backend URL.
- Set `VITE_GOOGLE_OAUTH_URL` only when Google OAuth is fully implemented/configured.

## MongoDB Atlas production configuration

- Create a dedicated least-privilege database user.
- Restrict Atlas network access where possible.
- Use a URI containing the intended database name.
- Store the URI only in Render environment settings.
- Never commit or paste credentials into source, logs, issues, or chat.

## Screenshots

Actual local captures are in [screenshots](screenshots/README.md):

- Landing page
- Registration and login
- Dashboard
- Room create/join
- Collaborative editor
- Execution output
- Gemini assistant
- Mobile landing page

These are local application captures, not hosted deployment evidence.

## Production status

Not deployed. No GitHub push or hosted deployment was performed. Hosted two-browser and provider integration tests remain to be completed.

## Future enhancements

- Complete Google OAuth backend/frontend integration.
- Add REST room APIs and persistent authorization policy.
- Add comprehensive auth, room, Socket.IO, Judge0, and Gemini test suites.
- Complete formal security assessment.
- Add CI/CD and deployment smoke tests.
- Optimize Monaco bundle/worker output.
