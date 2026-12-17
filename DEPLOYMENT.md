# Deployment Guide: Supabase PostgreSQL + Vercel (or Firebase App Hosting)

## 1. Create a Supabase project and get the database URL
1. Sign up at https://supabase.com and create a new project (e.g. `secret-santa`).
2. Wait for the database to provision, then open **Connect** (top bar) → **ORMs / Connection String**:
   - **Direct connection (port `5432`)** — best for running migrations from your machine (`postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres` or `db.<ref>.supabase.co:5432/postgres`).
   - **Transaction pooler (port `6543`)** — best for serverless production (`Vercel` / `Firebase App Hosting`). The app already sets `prepare: false` in `lib/db/index.ts` for transaction pooler compatibility.

## 2. Local environment variables
Copy `.env.example` to `.env.local` **and** `.env` (Drizzle scripts read `.env`):

```env
DATABASE_URL=postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
SESSION_SECRET=<output of: openssl rand -base64 48>
```

## 3. Run migrations (against Supabase)
```bash
npm install
npm run db:migrate      # applies ./drizzle PostgreSQL migrations to DATABASE_URL
```
After changing `lib/db/schema.ts`: `npm run db:generate` then `npm run db:migrate`, and commit the new files in `drizzle/`.
`npm run db:seed` loads demo users (dev databases only; it refuses to run with `NODE_ENV=production`).

## 4. Push to GitHub
```bash
git add -A && git commit -m "Secret Santa on Supabase"
gh repo create secret-santa --private --source=. --push
```

## 5. Deploy the Next.js app

### Option A: Vercel (Free Hobby plan)
1. Go to https://vercel.com → **Add New → Project → Import** your `secret-santa` repo.
2. Add environment variables for Production:
   - `DATABASE_URL`: your Supabase Transaction Pooler URL (port `6543`)
   - `SESSION_SECRET`: your 32+ char random string
3. Click **Deploy**.

### Option B: Firebase App Hosting (Blaze plan)
1. Store secrets in Firebase App Hosting:
   ```bash
   firebase apphosting:secrets:set DATABASE_URL
   firebase apphosting:secrets:set SESSION_SECRET
   ```
2. Connect your GitHub repo in **Firebase Console → Build → App Hosting** (`apphosting.yaml` is already configured).

## 6. Test production
1. Open the deployed URL and create an account (this is the organizer).
2. Create an event with your three wishlist links.
3. In a private window, create 2 more accounts, open `/join/<CODE>` and join with wishlist links.
4. As organizer, click **Run the draw**. A second click or second tab fails with "already done".
5. Every account (organizer included) sees exactly one recipient and their three links.
6. Confirm `GET /api/assignments/me?eventId=<id>` only ever returns the logged-in user's own recipient.
