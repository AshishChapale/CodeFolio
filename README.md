# CodeFolio

A professional portfolio builder. Developers sign up, add their projects,
skills and education in a dashboard, pick a theme, and share a public link
such as `/user/yourname`.

- **Live app:** https://code-folio-nine.vercel.app
- **Demo profiles:** `/user/demo1` (Studio), `/user/demo2` (Midnight), `/user/demo3` (Slate)
- **API:** https://codefolio-fwaq.onrender.com
- **Design note:** [SYSTEM_DESIGN.md](./SYSTEM_DESIGN.md)

> The API runs on a free Render instance, so the first request after a period
> of inactivity can take up to a minute.

## Features

- Register / login with JWT authentication
- Dashboard: profile and photo upload, projects, skills, education, social links
- Three themes (Studio, Slate, Midnight) from one shared layout
- Public portfolio at `/user/:username` and `/:username`
- Contact form that emails the portfolio owner
- Responsive on phones, tablets and desktop

## Tech stack

React 19 · Vite · React Router · Node.js · Express 5 · MongoDB Atlas (Mongoose) ·
Cloudinary (images) · Nodemailer (contact email) · Vercel + Render

## Project structure

```
client/   React app (pages and components split into auth / dashboard / public)
server/   Express API (routes, controllers, models, middleware, seed script)
```

## Run locally

```bash
# 1. API
cd server
npm install
cp .env.example .env     # then fill in your values (see below)
npm run dev              # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev              # http://localhost:5173
```

### Server environment variables (`server/.env`)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for signing login tokens |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Profile image uploads |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Contact form email |

### Client environment variable (`client/.env`)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL, e.g. `https://codefolio-fwaq.onrender.com/api` (defaults to `http://localhost:5000/api`) |

### Demo profiles

```bash
cd server
npm run seed     # creates/updates demo1, demo2, demo3
```

## Build

```bash
cd client && npm run build    # outputs client/dist
```

## Deployment

- **Backend:** Render Web Service, root `server`, build `npm install`, start `node server.js`, environment variables as above.
- **Frontend:** Vercel, root `client`, framework Vite, `VITE_API_URL` set to the Render API URL. `vercel.json` rewrites all paths to `index.html` so direct links like `/user/demo1` work.

## API overview

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account |
| POST | `/api/auth/login` | – | Log in |
| GET/PUT | `/api/auth/profile` | JWT | Read / update own profile |
| GET/POST/PUT/DELETE | `/api/auth/projects` | JWT | Manage projects |
| GET | `/api/users/:username` | – | Public portfolio |
| POST | `/api/users/:username/contact` | – | Send message to owner |
