# Hearth

A small, real-time direct-message app for a group of friends — sign up, log in,
pick people from your contact list, and chat instantly. Built with React
(Vite) on the frontend, Node/Express + Socket.IO on the backend, and
PostgreSQL for storage.

## Project structure

```
chat-app/
├── client/          React app (Vite)
│   └── src/
│       ├── pages/       Login, Signup, Chat
│       ├── components/  Sidebar, ConversationView, ThemeControls, etc.
│       ├── context/     AuthContext, ThemeContext
│       └── styles/      design tokens + page styles
├── server/          Express + Socket.IO API
│   ├── routes/          auth, users, messages
│   ├── socket.js         real-time messaging, presence, typing
│   ├── schema.sql        run this once against your database
│   └── server.js
└── package.json     root scripts that build/start both together
```

In production, the Express server serves the built React app itself, so you
only need **one** Render service.

## 1. Local setup

You'll need Node.js 18+ and a PostgreSQL database (local install, or a free
one from [Neon](https://neon.tech) / [Supabase](https://supabase.com) / Render
work fine).

```bash
# from the chat-app/ folder
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env`:
- `DATABASE_URL` — your Postgres connection string
- `JWT_SECRET` — any long random string. Generate one with:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

Create the tables:

```bash
psql "$DATABASE_URL" -f server/schema.sql
```

Install and run both apps in dev mode (two terminals):

```bash
npm install --prefix server && npm run dev:server
npm install --prefix client && npm run dev:client
```

Open http://localhost:5173 — the Vite dev server proxies API and
WebSocket requests to the Express server on port 4000.

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "Hearth chat app"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

## 3. Deploy on Render

**Database**
1. Render dashboard → **New → PostgreSQL**. Create it, then copy the
   **Internal Database URL** once it's ready.
2. Open the **psql** shell from the database page and paste the contents of
   `server/schema.sql` in, or run it from your machine:
   `psql "<External Database URL>" -f server/schema.sql`

**Web Service**
1. Render dashboard → **New → Web Service** → connect your GitHub repo.
2. Settings:
   - **Root Directory:** leave blank (the repo root)
   - **Build Command:** `npm run build`
   - **Start Command:** `npm start`
3. Add environment variables:
   - `DATABASE_URL` → the Internal Database URL from step 1
   - `JWT_SECRET` → a long random string
   - (`PORT` is set automatically by Render — you don't need to add it)
4. Deploy. Render builds the client, then starts the server, which serves
   the app and the API from the same URL.

No separate frontend deploy, no CORS configuration needed — it's all one
origin.

## Design system

- **Type:** [Spectral](https://fonts.google.com/specimen/Spectral) for
  headlines, [Karla](https://fonts.google.com/specimen/Karla) for everything
  else.
- **Palette:** `#f3efe6` linen, `#1c2620` moss (fixed brand panel),
  `#a8752b` brass (light-mode accent) / `#d3a24e` (dark-mode accent),
  `#8b4b3b` clay (light) / `#cc8468` (dark, sent-message bubbles).
- Full token list lives in `client/src/styles/tokens.css` — change it there
  and the whole app updates.
- Dark/light mode and a custom chat background (solid color or image URL)
  are both saved per-account (the palette icon in the sidebar).
