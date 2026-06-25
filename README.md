# DevConnect 🍁

A modern full-stack platform connecting Canadian businesses with a curated roster of elite web developers.

Built with **Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion · Prisma · SQLite**.

---

## ✨ Features

- **Animated, modern UI** — aurora background, glassmorphism, gradient text, scroll & hover motion (Framer Motion).
- **Simple email/password auth** — register & login with name + email, JWT in an httpOnly cookie, bcrypt-hashed passwords.
- **Two roles: Customer & Developer** (plus Admin).
- **Customers** post projects (title, description, budget, contact email) for free.
- **Developers** can browse projects, but **customer contact details are locked behind a paid subscription**. Subscribe → details unlock instantly.
- **Max 5 developers** — the roster is capped. Once 5 seats are taken, new developer signups are blocked automatically.
- **Admin dashboard** — platform stats and recent projects.

---

## 🚀 Run locally

Requires **Node.js 18+** (tested on Node 22).

```bash
# 1. Install dependencies
npm install

# 2. Set up the database (creates SQLite db, runs migrations)
npx prisma migrate dev --name init

# 3. Seed demo accounts + sample data
npm run db:seed

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000**.

> To run on a specific port: `PORT=5051 npm run dev`

### Demo accounts (password for all: `password123`)

| Role | Email |
|------|-------|
| Customer | `customer@example.com` |
| Developer (free) | `dev1@example.com` |
| Developer (subscribed) | `dev2@example.com` |
| Admin | `admin@devconnect.ca` |

---

## 🔑 Environment variables (`.env`)

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="<a long random string>"
```

Generate a strong secret:
```bash
openssl rand -hex 32
```

For production with PostgreSQL, change `DATABASE_URL` and the `datasource` provider in `prisma/schema.prisma` to `postgresql`.

---

## 🏗️ Project structure

```
src/
  app/
    page.tsx                 # Landing page (hero, how-it-works, roster, pricing)
    login/ , signup/         # Auth pages
    dashboard/
      customer/              # Post & view your projects
      developer/             # Browse leads (contact gated by subscription)
      admin/                 # Platform overview
    api/
      auth/                  # register, login, logout, me
      projects/              # create + list (gating logic lives here)
      subscription/          # mock subscribe (Stripe-ready)
      developers/            # public roster + seat count
  components/Navbar.tsx
  lib/
    auth.ts                  # JWT session (jose) + cookies
    db.ts                    # Prisma client
    guard.ts                 # server-side role guard
    utils.ts                 # MAX_DEVELOPERS, CAD formatter, cn()
prisma/
  schema.prisma              # User, Subscription, Project models
  seed.ts                    # demo data
```

## 🧠 Key business rules (where they live)

- **Max 5 developers** → `src/app/api/auth/register/route.ts` (+ `MAX_DEVELOPERS` in `src/lib/utils.ts`).
- **Subscription-gated contact details** → `src/app/api/projects/route.ts` (developer branch redacts `contactEmail`/name unless `subscription.status === "active"`).
- **Role-based dashboard routing** → `src/lib/guard.ts`.

See **DEPLOY.md** for Canadian hosting options & requirements, and for swapping the mock subscription to real Stripe billing.
