# Kakvera Global — project notes

Ongoing notes for the Kakvera website so later sessions can pick up quickly.

**Agent chat (this project):** https://cursor.com/agents/bc-c4c38259-bf1d-4b05-abf8-bd6b4b59838a  
**Repo:** `Kakveraglobal/Kakveraglobal-web` (only — do not mix with other GitHub projects)  
**Live site:** https://www.kakveraglobal.com (GitHub Pages)  
**Stack:** Vite + React + TypeScript + Tailwind  
**Last updated:** 17 Nov 2026 (Rider app + Supabase wiring)

## Resume here (17 Nov 2026)

**Active:** **Kakvera Rider app** (PWA) — riders + admin, Nigeria only, status updates first (GPS later). Play Store / App Store later.

**Locked v1 decisions**
- Roles: rider + admin
- Verification: phone signup + ID/selfie upload + manual admin approve (OTP SMS later)
- Orders: admin creates/assigns only
- Delivery statuses: Open → (rider claims) Awaiting confirm → Assigned → Picked up → Delivered
  - Admin can still assign a rider directly
  - Migration: run `supabase/migration_claim_jobs.sql` on existing projects
- Payouts: bank details + admin mark paid (manual transfer; no Paystack/Flutterwave yet)
- Platform: PWA first; later **subdomain** (e.g. `app.` / `riders.`) + Services “Additional Services” link — do after demo is solid
- Data: **Supabase** when `.env.local` has keys; otherwise **local demo** (`localStorage`)

**Entry:** `/app` · Demo (no env): admin `08011111111` / `Admin1234` · rider `08022222222` / `Rider1234`

### Supabase setup (do this to leave demo mode)
1. Create a free project at https://supabase.com  
2. SQL Editor → run `supabase/schema.sql`  
3. Auth → Providers → Email → **disable Confirm email**  
4. Create admin user (see `supabase/create-admin.sql`)  
5. Project Settings → API → copy URL + anon key into `.env.local`:
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`
6. Restart `npm run dev` — login page should say **Connected to Supabase**

**Keep for later (do not drop):** Shop / Source / Ship / Cart website concept — still paused.

**Recently done:** China → Nigeria + Gadgets Express **peak season** rates live (`public/rate-cards/china-nigeria.jpg`). [PR #25](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/25)

### Parked — Shop / Source / Ship / Cart concept (KEEP)

- Status: **PAUSED** — mockups reviewed only; **not implemented**
- User (17 Nov 2026): explicitly keep this stored; it is **not** the new app being started now; we will come back to it later
- Idea: one customer hub with 4 tabs
  1. **Shop** — demo catalogue → cart (inspiration; not verified stock/checkout)
  2. **Source a Product** — request form → WhatsApp quote
  3. **Ship Your Goods** — shipping request form → WhatsApp
  4. **My Cart** — cart review (empty state in mockup)
- Not a full e‑commerce checkout; WhatsApp lead capture; demo prices marked unverified
- Mockup screenshots (agent assets):
  - `/home/ubuntu/.cursor/projects/workspace/assets/3563075b-c265-4daf-b152-b91f74aa0e09.png` — Shop / Discover products
  - `/home/ubuntu/.cursor/projects/workspace/assets/4f1d4cee-5cc6-4952-bbec-dea80d04c781.png` — Source a Product
  - `/home/ubuntu/.cursor/projects/workspace/assets/57e87754-bd29-42ad-b33c-22215355082f.png` — Ship Your Goods
  - `/home/ubuntu/.cursor/projects/workspace/assets/866600b9-0e12-4cff-b5a4-5437c4cf252e.png` — My Cart empty

### Also in flight

1. **PWA mobile install help** — draft [PR #22](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/22) on branch `cursor/pwa-mobile-install-838a`  
   - iPhone: Safari Share → Add to Home Screen instructions  
   - Android: Chrome Menu → Install / Add to Home screen  
   - Navbar **Get the App** button  
   - **Not merged yet** — waiting for user OK to ship

### Constraints to remember

- Do **not** put hidden partner names (NBC Sky Logistics, Skyjet, etc.) on the public site or in rate cards.
- Stay on **GitHub Pages** unless user asks to move.
- Deploy by merging to `main` unless user says local-only.
- Save progress in this file when asked.
- Preview before shipping when user asks (learned from PWA preview miss).

**Useful links:** this chat above · live site · `/shipping-rates` · `/track-shipment`

## Done

- **Quote → trade email** — Request a Quote mailto goes to `trade@kakveraglobal.com`. [PR #1](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/1)
- **Quote → WhatsApp** — Side-by-side **Email Quote** / **WhatsApp Quote** buttons. [PR #3](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/3)
- **Shipping Rates page** — `/shipping-rates` with tabbed corridors + downloadable rate cards. [PR #4](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/4)
  - China → Nigeria (general air/sea)
  - China → Nigeria Gadgets Express
  - Turkey → Nigeria
  - UK ↔ Nigeria
  - Nigeria ↔ Canada
- **Track Shipment page** — `/track-shipment` live via Google Apps Script + Sheets. [PR #6](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/6) / [PR #7](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/7)
- **Contact details refresh** — [PR #10](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/10)
  - Phone / WhatsApp (main): `+234 816 277 7605` · Secondary: `+234 815 613 1470`
  - Address: Airport Road, Ikeja, Lagos
  - Hours: Mon–Sat 10am–7pm WAT (Sunday closed); shown on Home, Contact, Footer
  - RC: `9263583`
  - Contact map removed → **Partner With Us — coming soon** placeholder
- **Brand imagery update** — Home hero, About Our Story, and all four Services section images replaced with KGS branded assets in `/public/`. [PR #13](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/13)
- **China rates refresh** — Updated China → Nigeria + Gadgets Express prices; Lagos/Onitsha/Abuja/Kano destination rates under China tab. [PR #14](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/14)
- **Site title** — “Official Website” in `index.html`. [PR #15](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/15)
- **Hidden partners** — Removed NBC Sky Logistics [PR #16](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/16) and Skyjet [PR #17](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/17) from public copy. Destination notes say “higher destination rate” only.
- **China / Gadgets rate cards restored** — Partner-safe downloads live: `china-nigeria.jpg`, `china-nigeria-destinations.jpg`, `china-nigeria-gadgets.jpg`. [PR #19](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/19)
- **PWA foundation** — Installable Progressive Web App: web manifest, app icons, service worker (offline shell + cached assets), install/update prompts. [PR #21](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/21)
- **China peak-season rates** — Combined China → Nigeria rate card (air by city, Gadgets Express, sea by city); typed rates + download updated.

## Company / contact (current)

- Phone / WhatsApp (main): `+234 816 277 7605` · Secondary: `+234 815 613 1470`
- Address: Airport Road, Ikeja, Lagos
- Hours: Monday–Saturday 10:00 AM – 7:00 PM WAT · Sunday closed
- RC: 9263583
- Quote form → `trade@kakveraglobal.com` **or** WhatsApp (`+234 816 277 7605`)
- General contact form routes by subject (General / Trade / Imports / Exports / Support)
- Also used: `info@`, `imports@`, `exports@`, `support@`, `logistics@kakveraglobal.com`

## Shipment tracking ↔ Google Sheets

**Lookup key:** `KGS Shipment ID` (column A), e.g. `KGS-CN-2609-001`  
**Public fields shown:** Route, Mode, Item Description, Weight/CBM, Current Status, Last Update  
**Keep private:** Customer Name, Phone, Forwarder, Next Action, Assigned To

**Live Web App URL** (in `src/config/shipmentTracking.ts`):  
`https://script.google.com/macros/s/AKfycbyo1bvMRWmLalSyh9PptpcHF-DKuT7vxhh0O0IuGZrreo4npQ1gVIWgGdt6RqnO9bxxWA/exec`

**Script source:** `google-apps-script/shipment-lookup.gs`  
- Searches all sheet tabs, normalizes IDs  
- If redeploying: Extensions → Apps Script → paste script → Deploy → New version → Web app (Execute as Me, Anyone)

**Test:** `WEB_APP_URL?id=KGS-CN-2609-001` should return JSON `ok:true`

Sheet columns (A–S): KGS Shipment ID, Date Booked, Customer Name, Phone, Route, Mode, Cargo Type, Item Description, Qty, Weight/CBM, Forwarder, Origin Warehouse, Date Warehouse, Dispatch Date, Current Status, Last Update, Next Action, Next Action Date, Assigned To

## Design decisions

- Typed rates on the site (not image-only); keep rate-card images as downloads in `/public/rate-cards/`
- Existing Kakvera blue/white visual language
- Stay on GitHub Pages for now (SPA deep links use `404.html` fallback)
- Never show hidden partner brand names on the public site or in rate-card assets

## Open / next

- **Supabase** — user creates project + runs schema; add `.env.local` keys; create admin
- **Subdomain deploy + Services link** — after demo/backend solid (not under main site forever)
- **GPS / Play Store / App Store** — later
- **Shop / Source / Ship / Cart concept** — KEEP parked
- **PWA mobile install** — [PR #22](https://github.com/Kakveraglobal/Kakveraglobal-web/pull/22) draft
- **Partner form** — placeholder on Contact

## Key files

- `src/rider-app/` — Rider + admin PWA app (routes under `/app`)
- `src/rider-app/data/store.ts` — picks Supabase vs local demo
- `supabase/schema.sql` — tables, RLS, storage policies
- `supabase/create-admin.sql` — admin user steps
- `.env.example` — `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `src/pages/Contact.tsx` — quote + contact + partner placeholder
- `src/pages/Home.tsx` — business hours highlight
- `src/pages/ShippingRates.tsx` — shipping rates UI
- `src/pages/TrackShipment.tsx` — shipment tracking UI
- `src/config/shipmentTracking.ts` — Web App URL
- `google-apps-script/shipment-lookup.gs` — secure sheet lookup
- `public/rate-cards/` — downloadable rate-card JPGs
- `public/icons/` — PWA / favicon assets
- `src/components/PwaPrompts.tsx` — install + update banners (mobile help on PR #22 branch)
- `vite.config.ts` — Vite + `vite-plugin-pwa`
- `.github/workflows/deploy.yml` — GitHub Pages deploy on `main`
- `PROJECT_NOTES.md` — this file (session handoff)
- `SESSION_HANDOFF.md` — short handoff for new chats

## Rider app: production connection (no public connect form)
- The "Connect Supabase" form and demo accounts only appear in dev (`npm run dev`).
- Production builds read `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the GitHub Actions build step.
- Set both as repository **Variables** (Settings > Secrets and variables > Actions > Variables). Without them the live login page shows "temporarily unavailable".

## Brand: KGS Veygo
- Rider app renamed to **KGS Veygo** (in-app + nav link).
- Visual system: Syne + Figtree, ocean/sun/coral/leaf palette, atmospheric login, scoped under `.veygo-app` so marketing site styling is unchanged.

## Rider setup tip
- Jobs / Verification / Payout show a “Get more rides” tip until ID verification is approved and bank payout details are saved.

## Registration PIN / OTP
- **Email PIN for new rider signups** (implemented): signup collects real email → 6-digit PIN via Supabase → then ID verification.
- Existing test admin/rider accounts (phone + password, no real email) are unchanged — no PIN required to log in.
- Phone SMS PIN still optional later (paid provider).

### Enable on Supabase (required for live PIN emails)
1. Run `supabase/migration_email_pin.sql` in SQL Editor.
2. Auth → Email: allow OTP / ensure email template includes `{{ .Token }}` (6-digit code).
3. New riders use real email as Auth identity; login still asks for **phone + password** (resolves email via `auth_email_for_phone`).

## Open jobs not showing
- Cause: existing Supabase project still had old RLS (riders only saw orders assigned to them).
- Fix: run `supabase/migration_claim_jobs.sql` in SQL Editor (adds open-job select policy + `list_open_orders()` RPC).

## Idle logout
- Signed-in users are logged out after **10 minutes** of no mouse/keyboard/touch activity (also checked when returning to the tab).

## UX polish (batch 1)
- Refresh on Jobs / Orders / Riders
- Toast feedback for claim, approve, status, payout, create order
- Offline banner when disconnected
- Confirm dialogs for cancel order, reject claim, reject rider, mark delivered
- Actionable empty states

## Publish path
- No new domain required for v1: Veygo lives at `www.kakveraglobal.com/app` on the same GitHub Pages site.
- Optional later: subdomain (e.g. `app.` / `riders.`) + DNS + separate deploy.
- Our Brands now features KGS Veygo (Kakvera Style / Partner Shop placeholders removed).

## Order visibility + delete
- Admin can **Hide from riders / Show to riders** on open (unassigned) jobs.
- Admin can **Delete order** permanently (with confirm).
- Migration: run `supabase/migration_order_visibility_delete.sql` in Supabase SQL Editor.

## Leave /app logs out
- Navigating from `/app/*` to the main website clears the Veygo session automatically.
- Refreshing an `/app` page still keeps you signed in.
