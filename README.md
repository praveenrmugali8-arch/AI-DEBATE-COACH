# 🎤 AI Debate Coach & Presentation Analysis Platform

An AI-powered platform for **students**, **educators**, and **debate hosts** to practice debating, improve public speaking, analyze presentations, organize classes, and conduct **live video debates** — ready to deploy on **Vercel**.

## ✨ Features

### 🎓 Students
- **AI Practice Room** — debate an AI opponent with live timer, transcript, counterarguments, real-time **logical fallacy detection**
- **Full AI Analysis** — 8 skill dimensions (argument strength, evidence, logic, confidence, pace, filler words, relevance, rebuttal) + recommendations
- **Presentation Analysis** — upload/record and get delivery, communication, visual & content scoring
- **Debate History** — filterable session log with detailed reports
- **Analytics** — score history, skill radar, weekly performance, AI insights
- **Learning** — tracks for Critical Thinking, Argument Building, Delivery & Cross-questioning

### 🏫 Educators
- Class creation with join codes & announcements
- Student performance tracking
- Assignments with deadline/submission/late tracking and scoring
- **Live Video Class** — HD video room with chat, raise-hand, screen share & reactions
- Class analytics & leaderboard

### 🏆 Hosters
- Host & schedule debates (lunch / fortnightly / overnight / virtual / registered)
- Approve/reject registrations
- **Live Video Debate** — full broadcast room with registered speakers
- Debate management & history

## 🚀 Deploy to Vercel

The platform is **fully client-side rendered** and persists data in the browser via `localStorage` — so it deploys to Vercel with **zero configuration** and **no database required**.

### One-click deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-org/ai-debate-coach)

### Manual deploy
1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the project.
3. (Optional) Add a `DATABASE_URL` environment variable if you want PostgreSQL persistence on the health endpoint.
4. Deploy — the build command is `next build` (auto-detected).

### Environment variables
| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | No | Optional Postgres connection string used by `/api/health`. The app itself uses localStorage. |
| `NEXT_PUBLIC_*` | No | Any public env vars are exposed to the browser. |

## 🔐 Demo Accounts
Pick a role on the login screen and it auto-fills a demo account (password: `password`):
- 🎓 **Student** — `student@demo.com`
- 🏫 **Educator** — `educator@demo.com`
- 🏆 **Hoster** — `hoster@demo.com`

## 🛠️ Tech Stack
- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS 4**
- **Recharts** (analytics charts)
- **Drizzle ORM** + Postgres (optional)
- localStorage data store (no backend required)

## 📁 Project Structure
```
src/
├─ app/                # Next.js App Router (root layout, health API)
├─ components/         # UI primitives, layout, live video room
├─ views/              # Feature pages by role
├─ lib/                # Types + data store (localStorage + seed data)
└─ db/                 # Optional Drizzle Postgres connection
```
