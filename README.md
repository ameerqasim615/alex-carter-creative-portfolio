# Alex Carter — Demo Portfolio (Project 10: Personal Creative Portfolio)

A premium, dark, full-stack creative portfolio website — hero, about, skills, services,
project case studies, testimonials, experience timeline, blog, contact inbox, user
dashboard and a complete admin CMS — running entirely on **free** services
(Cloudflare Pages + Workers + D1 free tiers). No paid APIs, no credit card, no paid templates.

> **Honesty note:** "Alex Carter" is a **fictional demo persona**. Every project,
> testimonial, timeline entry, blog post and contact detail is clearly-labelled sample
> content stored in the database. Nothing here claims real experience or real clients.
> Replace all of it from the admin panel (Site settings + each content section) before
> using this as a real person's portfolio. The demo notice is shown in the footer,
> the about section and the admin panel.

> Status: **live on free Cloudflare tiers, verified 2026-12-16.**
> - Website: https://alex-carter-portfolio-dzo.pages.dev
> - API: https://portfolio10-api.aq043518.workers.dev/api/health
> - Suggested GitHub repo name: `alex-carter-creative-portfolio`

## Demo accounts (seed data, demo only)

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@alexcarter.demo    | Admin@123  |
| User  | user@alexcarter.demo     | User@123   |

Log in at `/login` (one-tap demo fill buttons included). Admin lands on `/admin`,
users on `/dashboard`. Change these before any real deployment.

## Features

**Public site**
- Premium dark hero (near-black + electric violet/cyan gradients, Space Grotesk display
  type, grid backdrop, glow, floating profile card, skills marquee) driven by the
  `profile` table — name, headline, tagline, availability, images all editable.
- About section + skills grouped by category with honest level labels
  (Core / Working knowledge / Exploring — no invented proficiency percentages).
- Services grid with icons, deliverables and price labels (DB-backed).
- Projects grid with **category filters + live search** (debounced) and pagination;
  project detail pages with image gallery (thumbnails), tech stack, role/year/client,
  live/GitHub links **only when set**, related projects, save-to-favourites heart.
- Experience timeline and testimonials (star ratings), both demo-labelled.
- Blog listing with search + pagination; article pages by slug with tags, reading time,
  view counter, `##` heading rendering and related posts.
- Contact form (home + `/contact`) stored as database messages; logged-in senders see
  them in their dashboard with read/unread status.
- SEO/Open Graph/Twitter meta, per-page document titles, animations with
  `prefers-reduced-motion` support, skeletons, error/empty states, toasts,
  fully responsive with no horizontal overflow (verified desktop + mobile).

**User accounts**
- Register/login (PBKDF2-hashed passwords, JWT sessions), role `user`.
- Dashboard: saved/favourite projects, my sent messages, counts.

**Admin panel** (`/admin`, role `admin` only, responsive sidebar)
- Overview stats (projects, posts + views, messages/unread, testimonials, skills,
  services, users, favourites), latest messages, activity log.
- Full CRUD with search + paginated tables for **projects** (incl. gallery image URLs,
  featured/published flags), **blog posts**, **testimonials**, **skills**,
  **services**, **experience**.
- Contact inbox: unread/read filters, search, mark read/unread, reply (mailto), delete.
- Users list (search, roles — password hashes never exposed).
- Site settings/profile editor reflected on the public site immediately.

## Architecture

```
Browser (React SPA, Cloudflare Pages)
        │  fetch /api/*  (Bearer JWT)
        ▼
Cloudflare Worker (Hono, TypeScript REST API)
        │  parameterized SQL only
        ▼
Cloudflare D1 (SQLite) — 12 tables (below)
```

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide icons, React Router.
- **Backend:** Cloudflare Workers + Hono. REST endpoints under `/api/*`.
- **Database:** Cloudflare D1 (SQLite) with versioned migrations and seed data.
- **Auth:** PBKDF2-SHA256 password hashing (100k iterations, per-user salt, WebCrypto),
  HMAC-SHA256 signed JWTs, role-based access control (`admin` / `user`),
  server-side authorization on every protected endpoint, input validation, rate limiting
  on auth/contact endpoints, security headers. localStorage holds only the auth token.
- **Images:** royalty-free Unsplash direct URLs with graceful fallback.

## Database tables

`users` (admin/user) · `profile` (single-row site settings) · `skills` · `services` ·
`projects` · `project_images` (FK cascade) · `testimonials` · `experience` ·
`blog_posts` (unique slug, views) · `contact_messages` (optional FK to sender) ·
`favorites` (composite PK, FK cascades) · `activity_log`.
Foreign keys, CHECK constraints (roles, ratings, levels, lengths) and indexes included.

Seed data: demo admin + user, profile, 15 skills, 6 services, **9 sample projects**
(27 gallery images), 4 testimonials, 4 experience entries, **5 blog posts**, 2 messages.

## Folder structure

```
project-10-creative-portfolio/
├── frontend/                  # React + TypeScript + Vite + Tailwind
│   ├── src/
│   │   ├── components/        # Layout (header/footer), UI kit, ProjectCard
│   │   ├── context/           # Auth + profile + toast provider
│   │   ├── lib/               # API client + types
│   │   └── pages/             # Home, Projects, ProjectDetail, Blog(+Detail),
│   │                          # Contact, Auth, Dashboard, Admin
│   ├── index.html             # SEO + Open Graph meta
│   └── vite.config.ts         # /api proxy to local Worker
├── worker/                    # Cloudflare Worker API (Hono)
│   ├── src/index.ts           # All REST endpoints, auth, RBAC, generic admin CRUD
│   └── wrangler.toml          # Worker + D1 binding config
├── migrations/0001_init.sql   # Database schema (12 tables, FKs, checks, indexes)
├── db/seed.sql                # Demo persona + sample content
├── scripts/test-api.mjs       # 52 automated API tests
├── evidence/                  # Verification screenshots (desktop + mobile)
├── .env.example / worker/.dev.vars.example
└── package.json               # Convenience scripts
```

## Run locally (no Cloudflare account needed)

Requires Node.js 18+.

```bash
cd worker && npm install && cd ../frontend && npm install && cd ..
cp worker/.dev.vars.example worker/.dev.vars   # set a local JWT_SECRET
npm run db:migrate:local
npm run db:seed:local
npm run dev:api     # terminal 1 — Worker on http://127.0.0.1:8787
npm run dev:web     # terminal 2 — Vite on http://127.0.0.1:5173 (proxies /api)
```

## Test

```bash
npm run typecheck                      # frontend + worker tsc --noEmit
npm run build                          # production frontend build + worker typecheck
node scripts/test-api.mjs              # against local API (default http://127.0.0.1:8787)
node scripts/test-api.mjs https://portfolio10-api.aq043518.workers.dev   # against live API
```

**Verified 2026-12-16:** typecheck clean; production build succeeds; local D1
migrate + seed; **52/52 API tests pass locally and 52/52 against the live API**
(health, site payload, project filter/search/detail/404, blog list/detail/404,
contact create + validation, register/login/duplicate/wrong-password, favourite
toggle + my favourites/messages, 401 protected, 403 non-admin, admin stats,
admin CRUD for projects/blog/testimonials/skills/services/experience, inbox
unread filter + mark-read + delete, settings update reflected on public site,
admin search, users list without password hashes). Live routes `/`, `/projects`,
`/projects/:slug`, `/blog`, `/contact`, `/login`, `/admin` all return HTTP 200;
demo admin login verified live. Desktop + mobile screenshots in `evidence/`
(taken against a local build of the same code; image requests were stubbed with a
single sample photo because the sandbox proxy blocks headless Chrome — the live
site serves the distinct Unsplash image per project).

## Deploy (free Cloudflare)

Already deployed as above. To redeploy your own copy:

1. Create a D1 database (free tier), put its id in `worker/wrangler.toml`, apply
   `migrations/0001_init.sql`, then run `db/seed.sql`.
2. Deploy the Worker (`cd worker && npx wrangler deploy`) with the `DB` D1 binding and
   set the `JWT_SECRET` Worker secret (`npx wrangler secret put JWT_SECRET`).
3. Build the frontend with `VITE_API_URL=https://<your-worker>.workers.dev npm run build`
   (in `frontend/`) and deploy `frontend/dist` to Cloudflare Pages
   (`npx wrangler pages deploy dist`). `frontend/public/_redirects` handles SPA routing.

Live resources used here: Pages project `alex-carter-portfolio`
(https://alex-carter-portfolio-dzo.pages.dev), Worker `portfolio10-api`,
D1 database `portfolio10-db`. All free tier; no card required.

## API summary

Public: `GET /api/health`, `GET /api/site`, `GET /api/projects?category&search&page`,
`GET /api/projects/:slug`, `GET /api/blog?search&tag&page`, `GET /api/blog/:slug`,
`POST /api/contact`.
Auth: `POST /api/auth/register|login`, `GET /api/auth/me`.
User: `POST /api/favorites/:projectId`, `GET /api/me/favorites|messages|summary`.
Admin: `GET /api/admin/stats|users|settings`, `PUT /api/admin/settings`,
CRUD `GET|POST /api/admin/{projects|blog|testimonials|skills|services|experience}`,
`PUT|DELETE /api/admin/{entity}/:id`,
`GET|PATCH|DELETE /api/admin/messages[/:id]`.

## Limitations / honest notes

- Demo persona and sample content throughout — must be replaced before real use;
  demo passwords are public in this README by design.
- Contact form stores messages in the DB inbox; it does not send real email
  (no paid email service). "Reply" opens the visitor's mail client.
- Images are hot-linked Unsplash URLs; upload your own assets for production.
- Blog content uses a minimal `## heading` + paragraph renderer, not full Markdown.
- Rate limiting is per-isolate in-memory (best effort on Workers), fine for a portfolio.
