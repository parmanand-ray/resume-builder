# ProResume AI — ATS Resume Builder

Live preview, 6 ATS-friendly templates, ATS keyword checker, AI writing help aur text-based PDF download wala MERN resume builder.

**Stack:** React 19 + Vite + Tailwind v4 + Redux Toolkit (client) · Express 5 + MongoDB/Mongoose + JWT (server)

## Features
- Live side-by-side A4 preview (page-break markers), mobile pe Edit/Preview toggle
- 6 templates (Classic, Modern, Minimal, Photo, Executive, ATS Pro) + accent colors + custom color
- Section reorder, entries reorder, auto-save (Ctrl/Cmd+S bhi)
- ATS check: completeness checklist + job description keyword match (bina AI ke)
- AI: summary / bullets improve, smart PDF import (OPENAI_API_KEY ho tab) — warna basic import
- Public share link, duplicate, rename, delete, search
- Forgot / reset password (email via SMTP)
- Dark / light mode (saved), fully responsive

## Local setup
```bash
cp server/.env.example server/.env   # values bharo (MONGODB_URI, JWT_SECRET ...)
cp client/.env.example client/.env   # optional
npm install --prefix server && npm install --prefix client
npm run dev --prefix server          # API :3000
npm run dev --prefix client          # UI  :5173 (/api -> :3000 proxy)
```
SMTP set nahi hai to development me password reset link server console me print hota hai.

## Deploy on Render (ek hi Web Service)
| Setting | Value |
| --- | --- |
| Root directory | *(khaali — repo root)* |
| Build command | `npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |

Server `client/dist` ko khud serve karta hai, isliye `VITE_BASE_URL` khaali chhodo.

**Environment variables** (Render → Environment): `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL`, `APP_URL`, optional `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `IMAGEKIT_PRIVATE_KEY`. Details `server/.env.example` me.

> MongoDB Atlas: Network Access → IP Access List me `0.0.0.0/0` add karo, warna Render se connect nahi hoga. Server crash nahi karega — logs me hint ke saath retry karta rahega aur API 503 degi.
