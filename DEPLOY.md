# Deploying DevConnect — Canadian Hosting Guide

This app is a standard Next.js 14 server app (it uses server-side API routes, cookies, and a database — so it needs a **Node.js runtime**, not just static hosting).

---

## 1. Canadian data-residency: what you actually need to know

If you store Canadians' personal data (names, emails — which this app does), two things matter:

- **PIPEDA (federal):** Does **not** legally force data to physically stay in Canada. It requires *accountability* — you must protect the data and disclose if it's processed/stored outside Canada (e.g. in the US).
- **Quebec Law 25 / provincial & public-sector rules:** Much stricter. Government, health, and many Quebec-facing orgs **do** require application hosting **and** data storage to stay within Canadian jurisdiction.

**Bottom line:** For a private commercial site, US-region hosting is usually legal if you disclose it. If you want to advertise "hosted in Canada", or you'll serve government/health/Quebec clients, pick a **Canadian region / Canadian provider** below.

---

## 2. Recommended Canadian hosting options

| Option | Canadian region? | Best for | Notes |
|--------|------------------|----------|-------|
| **Railway** | ✅ deploy to a Canadian region; managed Postgres | Easiest full-stack deploy | Git push → live. Great DX. |
| **AWS (ca-central-1, Montreal)** | ✅ Canadian region | Enterprise / scale | Use Amplify, ECS, or EC2. Most control. |
| **Google Cloud (northamerica-northeast1, Montreal)** | ✅ | Scale | Cloud Run fits Next.js well. |
| **Azure (Canada Central / East)** | ✅ | Enterprise/.NET shops | App Service. |
| **Canadian Web Hosting / HostPapa / MapleDeploy** | ✅ Canadian-owned & located | "Made in Canada" branding | VPS — you run Node yourself. |
| **Vercel** | ⚠️ no Canadian compute region | Fastest Next.js DX | Fine under PIPEDA *with disclosure*; **not** suitable if you need data to stay in Canada. |

**My pick for you:** **Railway (Canadian region) + managed PostgreSQL** — simplest path that keeps data in Canada. AWS `ca-central-1` if you need enterprise-grade.

---

## 3. Switch from SQLite to PostgreSQL (for production)

SQLite is great for local dev but you want Postgres in production.

1. In `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"   // was: sqlite
     url      = env("DATABASE_URL")
   }
   ```
2. Set `DATABASE_URL` to your Canadian Postgres connection string (Railway/AWS RDS in ca-central-1, etc.).
3. Run migrations against it:
   ```bash
   npx prisma migrate deploy
   npm run db:seed   # optional, for demo data
   ```

---

## 4. Deploy steps (Railway example)

1. Push this project to a GitHub repo.
2. On [railway.app](https://railway.app): **New Project → Deploy from GitHub repo**.
3. In project settings, choose a **Canadian region**.
4. Add a **PostgreSQL** plugin → it provides `DATABASE_URL` automatically.
5. Add env vars:
   - `JWT_SECRET` → output of `openssl rand -hex 32`
   - `NODE_ENV` → `production`
6. Build command: `npm run build` · Start command: `npm run start`
   (`npm run build` already runs `prisma generate` + `prisma migrate deploy`.)
7. Deploy. Railway gives you a URL; add your custom domain (`.ca` recommended 🍁).

### Generic VPS (Canadian Web Hosting / MapleDeploy)
```bash
git clone <your-repo> && cd devconnect
npm install
# set .env with DATABASE_URL + JWT_SECRET
npm run build
npm run start            # or run under pm2 / systemd behind nginx
```
Put **nginx** in front for TLS (Let's Encrypt) and reverse-proxy to port 3000.

---

## 5. Production checklist

- [ ] `JWT_SECRET` set to a strong random value (NOT the dev default).
- [ ] `DATABASE_URL` points at a Canadian-region Postgres.
- [ ] Cookies are `secure` in production (already handled — `src/lib/auth.ts` sets `secure` when `NODE_ENV=production`, so **serve over HTTPS**).
- [ ] Change the seeded admin password (or delete the seed admin).
- [ ] Add a privacy policy disclosing where data is stored (PIPEDA accountability).
- [ ] Swap the mock subscription for **real Stripe** (below).

---

## 6. Turning the mock subscription into real Stripe billing

Right now `POST /api/subscription` flips a developer to `active` instantly (demo). To make it real:

1. `npm install stripe @stripe/stripe-js`
2. Create a Stripe Product + recurring Price ($49 CAD/mo).
3. Replace the body of `POST /api/subscription` with a **Stripe Checkout Session** create call and redirect the dev to `session.url`.
4. Add a webhook route `src/app/api/stripe/webhook/route.ts` that listens for `checkout.session.completed` / `customer.subscription.deleted` and updates the `Subscription` row's `status`.
5. Keep the gating logic in `src/app/api/projects/route.ts` exactly as-is — it already checks `subscription.status === "active"`.

Stripe supports CAD and is widely used by Canadian businesses.
