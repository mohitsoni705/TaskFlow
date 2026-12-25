# TaskFlow

TaskFlow is a full-stack task management app. You organize work into **boards**, track **tasks** through `todo → in-progress → done`, and use AI to estimate effort and due dates for a task.

## Features

- **Authentication**: sign up and log in with email and password. Passwords are hashed with bcrypt, and sessions use JWTs.
- **Boards**: create, rename, and delete boards. Each board belongs to the user who created it.
- **Tasks**: add tasks to a board with a title, description, priority (`low` / `medium` / `high`), and due date, then move them between status columns.
- **AI estimates**: when creating a task, ask the AI (Groq, `openai/gpt-oss-20b`) for an effort estimate, a suggested due date, and its reasoning.
- **Ask Tasky** *(in progress)*: a chat assistant with saved chat history. See [Project status](#project-status).
- **Light and dark themes**, and a responsive sidebar layout.

## Tech stack

| Layer    | Tools |
|----------|-------|
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, React Router 7, TanStack Query, Axios, Lucide icons |
| Backend  | Bun, Express 5, TypeScript, MongoDB + Mongoose, JWT, bcryptjs |
| AI       | Groq SDK (`groq-sdk`); the Google GenAI SDK is configured but not currently used |

## Project structure

```
TaskFlow/
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── pages/          # Login, SignUp, Dashboard, Boards, AskTasky, layout & route guards
│       ├── components/     # Board/task modals, sidebar, chat history panel, UI primitives
│       ├── services/       # Axios instance (api.ts), auth & chat API calls
│       └── context/        # Theme context
└── server/                 # Express API
    ├── index.ts            # Entry point (listens on port 8000)
    ├── app.ts              # Express app, middleware, route mounting
    ├── ai.service.ts       # Groq calls (task estimates, chat responses)
    ├── config/             # MongoDB connection, Groq and Gemini clients
    ├── controllers/        # auth, boards, tasks, ai
    ├── middlewares/        # JWT auth middleware
    ├── models/             # User, Board, Task, ChatTab, Chatbot
    └── routes/             # Route definitions
```

## Getting started

### Prerequisites

- [Bun](https://bun.sh/): the server runs `.ts` files directly
- [Node.js](https://nodejs.org/) 20+ and npm for the client
- A MongoDB database, such as a local instance or MongoDB Atlas
- A [Groq API key](https://console.groq.com/keys)

### 1. Clone

```bash
git clone https://github.com/mohitsoni705/TaskFlow.git
cd TaskFlow
```

### 2. Configure environment variables

Create `server/.env`:

```env
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key   # optional, not currently used
```

Create `client/.env`:

```env
VITE_BACKEND_URL=http://localhost:8000/api/v1
```

> The MongoDB connection string is set in `server/config/db.ts`. Point it at your own database.

Both `.env` files are git-ignored. Never commit them.

### 3. Start the server

```bash
cd server
bun install
bun run index.ts        # or: bun --watch index.ts for auto-reload
```

The API runs at `http://localhost:8000`.

### 4. Start the client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

### Client scripts

| Command           | Description                     |
|-------------------|---------------------------------|
| `npm run dev`     | Start the Vite dev server       |
| `npm run build`   | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build    |
| `npm run lint`    | Lint with oxlint                |

## API reference

Base URL: `/api/v1`. Routes marked 🔒 need an `Authorization` header that contains the JWT returned by login. Send the raw token, without a `Bearer` prefix.

### Auth
| Method | Path           | Description               |
|--------|----------------|---------------------------|
| POST   | `/auth/signup` | Create an account         |
| POST   | `/auth/login`  | Log in and receive a JWT  |

### Boards 🔒
| Method | Path          | Description                  |
|--------|---------------|------------------------------|
| POST   | `/boards`     | Create a board               |
| GET    | `/boards`     | List the current user's boards |
| GET    | `/boards/:id` | Get one board                |
| PUT    | `/boards/:id` | Update a board               |
| DELETE | `/boards/:id` | Delete a board               |

### Tasks 🔒
| Method | Path               | Description                                   |
|--------|--------------------|-----------------------------------------------|
| POST   | `/task`            | Create a task                                 |
| GET    | `/task/:boardId`   | List the tasks on a board                     |
| PUT    | `/task/:id`        | Update a task                                 |
| DELETE | `/task/:id`        | Delete a task                                 |
| PATCH  | `/task/:id/status` | Change status (`todo`, `in-progress`, `done`) |

### AI 🔒
| Method | Path       | Body                       | Returns                                |
|--------|------------|----------------------------|----------------------------------------|
| POST   | `/suggest` | `{ title, description }`   | `{ effort, dueDate, reasoning }`       |
| POST   | `/ask-ai`  | `{ query }`                | `{ response }`                         |

## Project status

**Ask Tasky** (branch `feature/chatbot`) is partly built:

- ✅ Chat page, recent-chats panel, routing, and sidebar entry on the client
- ✅ `POST /ask-ai`: single-turn question and answer through Groq
- ✅ `ChatTab` model
- ⬜ `Chatbot` message schema (currently empty)
- ⬜ `GET /chats`, `GET /chats/:chatId`, `DELETE /chats/:chatId` endpoints
- ⬜ Saving questions and answers to a chat, and returning `{ success, chat, message }` as the client expects
- ⬜ Sending conversation history and a system prompt to the model

## Deployment

The client includes a `vercel.json` that sends every route to `index.html`, so client-side routing works on Vercel. When you deploy, set `VITE_BACKEND_URL` to your hosted API's `/api/v1` URL.

## Contributing

Issues and pull requests are welcome. Create a feature branch from `main` and open a PR against it.

## License

MIT
