# Modern Portfolio Admin Dashboard — Setup & Deployment Guide

## 1. Architecture Overview

- **Frontend (`/admin`)**: Built inside the existing Next.js App Router project (`src/app/admin/`), styled with Tailwind CSS and custom SaaS UI primitives, using TanStack Query, React Hook Form + Zod, and Lucide icons. The existing public portfolio (`src/app/page.tsx`, `/projects`, `/blog`) is preserved.
- **Backend (`backend/`)**: Standalone NestJS REST API (`http://localhost:4000/api/v1`) with Swagger documentation at `http://localhost:4000/api/docs`, global DTO validation, centralized exception handling, and Supabase JWT + Role guards (`SupabaseAuthGuard`, `RolesGuard`).
- **Database & Storage (`supabase/migrations/`)**: Normalized PostgreSQL schema with UUID primary keys, `updated_at` triggers, indexes, Row Level Security (RLS) policies, and `portfolio-media` + `documents` Storage buckets.

---

## 2. Database Setup (Supabase)

1. Run the SQL migrations in your Supabase SQL Editor (or via `supabase db push`):
   - `supabase/migrations/20261125000001_initial_schema.sql`
   - `supabase/migrations/20261125000002_rls_and_storage.sql`
2. Ensure your admin user in **Supabase Auth** either:
   - Has `app_metadata.role = "admin"`, OR
   - Has a row in `public.profiles` with `role = 'admin'`, OR
   - Matches `ADMIN_EMAILS` in `backend/.env`.

---

## 3. Environment Variables

### Frontend (`.env.local`)
Copy `.env.example` to `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
REVALIDATE_SECRET=your-revalidate-secret
RESEND_API_KEY=your-resend-api-key
```
> **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` or any `NEXT_PUBLIC_*` variable.

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=4000
CORS_ORIGIN=http://localhost:3000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_EMAILS=workuhareg21@gmail.com
```

---

## 4. Running Locally

### Start the NestJS Backend
```bash
cd backend
npm install
npm run start:dev
```
- API Base URL: `http://localhost:4000/api/v1`
- Swagger UI: `http://localhost:4000/api/docs`

### Start the Next.js Frontend
```bash
npm install
npm run dev
```
- Public Portfolio: `http://localhost:3000`
- Admin Login: `http://localhost:3000/admin/login`
- Admin Dashboard: `http://localhost:3000/admin`

---

## 5. Production Deployment

- **Frontend**: Deploy the root Next.js app to Vercel or your Node host with `NEXT_PUBLIC_API_URL` pointing to your deployed NestJS URL.
- **Backend**: Deploy `backend/` to Railway, Render, Fly.io, or a Docker container (`npm run build && npm run start:prod`), setting `CORS_ORIGIN` to your production frontend domain.
