# The Red Lady Boutique: luxury boutique (portfolio prototype)

A luxury women's fashion and celebrity-wear shop for Kenya, with prices in Kenyan Shillings.
This is a **portfolio prototype**, built in phases:

| Phase | What it adds | Status |
| --- | --- | --- |
| 1 | Shop, owner's admin, smart stock badges | ✅ This version |
| 2 | M-Pesa and card checkout (test mode only) | Next |
| 3 | Customer accounts and Business Insights | Later |
| 4 | Mobile app (same backend) | Later |
| 5 | SMS, WhatsApp and owner alerts | Later |

## What Phase 1 does

**For shoppers**
- Home page, a shop page with brand filters, and product pages with large photos.
- Stock is tracked per size. The badge shows the stock of the size the shopper picks:
  - 6 or more: **In Stock**
  - 5 down to 1: **5 Remaining** … **1 Remaining**
  - 0: **Out of Stock**, the Buy Now button turns off, and a **Notify Me When Back** form appears.
- Checkout is not built yet (Phase 2), so Buy Now shows a "coming soon" note.

**For the owner** (at `/admin`)
- Sign in with email and password.
- Add a product: take a photo or choose from the gallery, then fill in brand, name, price in KSh,
  description, and how many of each size.
- Edit, **hide** (keep it but take it off the shop) or **delete** (with an "Are you sure?" step).
- **Preview** exactly what shoppers see, even for hidden products.
- See who asked to be told when a product is back.
- **Dashboard** (`/admin/dashboard`, opens after sign-in): live sales with a period filter
  (today, 7 days, 30 days, 3, 6 and 12 months) and a chart, today vs a usual day, out-of-stock and
  almost-gone lists, best sellers, slow movers, and inventory (bought in, sold, remaining) per size.

## What Phase 2 adds: checkout

- **Shopping bag and checkout**: shoppers add sizes to a bag, enter name, email, Kenyan mobile number and delivery or in-store pickup, and accept the Privacy Notice.
- **Payments**: with no payment key set, a clearly labelled **demo payment screen** simulates M-Pesa / Airtel Money (phone PIN prompt), card (test number 4084 0840 8408 4081 only) and Apple Pay. Adding a Paystack test key (`PAYSTACK_SECRET_KEY=sk_test_...`) switches to real Paystack checkout; live keys are refused unless `PAYSTACK_ALLOW_LIVE=true`.
- **Stock goes down only after payment is confirmed**, in one locked database step (`finalize_paystack_payment`) that can never go below zero and ignores repeats. If the last piece sells to someone else first, the order is flagged **Needs refund**.
- **Paystack webhook** (`/api/paystack/webhook`): checks Paystack's signature, re-checks the payment with Paystack, then confirms the order.
- **Owner Orders tab**: to deliver, needs refund, delivered, unpaid; mark delivered/collected, mark refunded, erase a customer's details on request.
- **Stock edits are + / − changes**, so a sale during editing is never overwritten. Additions count as stock received on the dashboard.
- **Privacy Notice** page for Kenya's Data Protection Act, 2019. Unpaid checkouts are removed after 90 days and "Notify me" emails after 12 months.

Setup: run `supabase/migrations/0005_checkout_and_payments.sql` in the Supabase SQL Editor, then add `SUPABASE_SECRET_KEY` (Supabase → Project Settings → API Keys → Secret keys) to Vercel's Environment Variables, and redeploy.

## How it is kept safe

- **Database rules (Row Level Security).** Shoppers can only read live products and leave an email
  for Notify Me. Only accounts in the `admins` table can add, change or delete anything. The
  database enforces this itself, so it holds even if someone bypasses the website.
- **Three checks for the admin.** A quick check before admin pages load, a full server-side check in
  every admin page and action, and the database rules.
- **No secrets in GitHub.** Only `.env.example` (blank) is committed. The app only needs the public
  "publishable" key; the secret key is never used in Phase 1.
- **Shoppers can never change stock.** From Phase 2, stock drops only after the payment provider
  confirms a payment, on the server.
- **Photos** are shrunk on the phone before upload, which also removes hidden location (GPS) data.
- **Data protection.** Notify Me stores only an email, product and size, for that purpose only.
  Before real customers use this, the business must register with Kenya's Office of the Data
  Protection Commissioner and publish a privacy notice.

## Demo content

The brands, products, address, phone number, email and social handles are **imaginary**, for the
portfolio demo. Real details go in [`src/lib/site.ts`](src/lib/site.ts); set `contactsAreReal` to
`true` there and the WhatsApp, email and social links become clickable.

## Tech

- [Next.js](https://nextjs.org) website (TypeScript, Tailwind CSS)
- [Supabase](https://supabase.com): database, login and photo storage (shared with the future app)
- [Vercel](https://vercel.com): hosting, updates automatically from GitHub

```
src/
  app/(shop)/        shop pages: home, /shop, /product/[slug]
  app/admin/         owner's admin: login, product list, add, edit, preview
  app/actions/       server actions (save, hide, delete, sign in, Notify Me)
  components/        shared building blocks (stock badge, product view, form)
  lib/               stock rules, validation, Supabase clients, auth check
  proxy.ts           refreshes the owner's login and guards /admin
supabase/migrations/ database tables, security rules and photo storage
tests/               automated tests (stock badges, validation)
```

---

## Setup guide (step by step)

You need two free accounts. You don't need to install anything to get the site online.

### Step 1: Create the Supabase project

1. Go to <https://supabase.com> and click **Start your project**. Choose **Continue with GitHub**.
2. Click **New project**.
   - **Name:** `luxury-boutique`
   - **Database password:** click **Generate a password** and save it in a password manager.
   - **Region:** pick the one closest to Kenya (for example **Frankfurt** or **Paris**).
3. Click **Create new project** and wait about 2 minutes.

### Step 2: Create the tables and security rules

1. In your Supabase project, open **SQL Editor** (left menu) and click **New query**.
2. Open [`supabase/migrations/0001_phase1_catalog.sql`](supabase/migrations/0001_phase1_catalog.sql)
   on GitHub, click the **Copy raw file** button, and paste it into the editor.
3. Click **Run**. You should see "Success. No rows returned".
4. Do the same with [`supabase/migrations/0002_api_grants.sql`](supabase/migrations/0002_api_grants.sql)
   in a new query. (Newer Supabase projects need this so the website may reach the tables.)
5. Do the same with [`supabase/migrations/0003_departments_and_demo_photos.sql`](supabase/migrations/0003_departments_and_demo_photos.sql)
   (adds Women/Men and categories).
6. Optional, for a full-looking demo shop: run [`supabase/seed_demo.sql`](supabase/seed_demo.sql). It adds 63
   imaginary products (54 women, 9 men) with invented brands and built-in demo photos. The file's
   first lines show how to remove them all again.
7. For the owner dashboard, run [`supabase/migrations/0004_orders_and_dashboard.sql`](supabase/migrations/0004_orders_and_dashboard.sql),
   then optionally [`supabase/seed_demo_sales.sql`](supabase/seed_demo_sales.sql) for 12 months of imaginary sales
   (marked as demo; real orders replace them once checkout is live).

### Step 3: Turn off public sign-ups

Only the owner should have an account.

1. Go to **Authentication → Sign In / Providers**.
2. Turn **off** "Allow new users to sign up" and click **Save**.

### Step 4: Create the owner's login

1. Go to **Authentication → Users → Add user → Create new user**.
2. Enter the owner's email and a strong password, tick **Auto Confirm User**, and click **Create user**.
3. Go back to **SQL Editor → New query**, paste this (use the same email), and click **Run**:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```

   It will say "Success. No rows returned". To check it worked, run
   `select u.email from public.admins a join auth.users u on u.id = a.user_id;`
   and you should see the owner's email.

### Step 5: Put the website online with Vercel

1. In Supabase, open **Project Settings → API Keys** and copy the **Publishable key**
   (starts with `sb_publishable_`). Then open **Project Settings → Data API** and copy the
   **Project URL**.
2. Go to <https://vercel.com>, choose **Continue with GitHub**, and click **Add New → Project**.
3. Import the `luxury-boutique` repository.
4. Open **Environment Variables** and add both:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your Publishable key
5. Click **Deploy**. After a minute or two you get a link like `luxury-boutique.vercel.app`.
6. Open `your-link/admin`, sign in with the owner's email, and add your first product.

**Never** paste the Supabase **secret** key (or `service_role` key) anywhere in this project.

---

## For developers (optional, on your own computer)

Needs Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the two values
npm run dev                  # http://localhost:3000
npm test                     # automated tests
```

To run a full local Supabase instead (needs Docker): `npx supabase start`, then use the
printed API URL and publishable key in `.env.local`.
