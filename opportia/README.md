# OPPORTIA — Unlock Your Opportunities. (3-Role Platform)

A complete frontend-only **Student, Employer, and Admin** opportunity platform built with **React, TypeScript, Vite, Bootstrap 5.3**, `localStorage`, and a **Vercel Serverless OpenAI endpoint** (`api/chat.ts`).

---

## Demo Login Credentials

- **Student:** `sachinverma3374@gmail.com` / `user@123`
- **Employer:** `employer@opportia.com` / `employer@123` (`TechNova Solutions`)
- **Admin:** `admin@opportia.com` / `admin@123`

Sessions persist in `localStorage` (`opportia_session`). Demo accounts are always available even after clearing storage.

---

## OpenAI Chatbot Setup (Vercel Serverless `/api/chat`)

`api/chat.ts` uses the official `openai` SDK and the **OpenAI Responses API** (`gpt-4o-mini`) reading `process.env.OPENAI_API_KEY` on the server side (never `VITE_`). If the API is offline or unconfigured, the frontend automatically uses a local rule-based fallback so the chatbot never displays raw errors during demos.

### 1. Get an OpenAI API Key
1. Sign in at [platform.openai.com](https://platform.openai.com/).
2. Go to **API Keys → Create new secret key** and copy your `sk-...` key.

### 2. Add `OPENAI_API_KEY` to Vercel
1. Open your project in **Vercel Dashboard → Settings → Environment Variables**.
2. Add `OPENAI_API_KEY` = `sk-your-key-here` for **Production**, **Preview**, and **Development**.
3. Redeploy so `/api/chat` picks up the secret.

---

## Run Locally

Frontend only (uses local rule-based fallback for chat):
```bash
npm install
npm run dev
```

Full stack locally with Vercel Serverless `/api/chat`:
```bash
cp .env.example .env.local
# Add your real OPENAI_API_KEY inside .env.local
npx vercel dev
```

Run tests and production build:
```bash
npm test
npm run build
```

---

## Deploy to Vercel
1. Push this repository to GitHub (or import via Vercel).
2. Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
3. Add `OPENAI_API_KEY` in Vercel Environment Variables and deploy.
