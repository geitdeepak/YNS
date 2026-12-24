# Y&S Legal — website and admin dashboard (React)

React implementation of the "Sapphire" redesign: a mobile-responsive public website and an admin dashboard.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Admin sign-in: `/admin/login` — owner account `admin@yandslegal.com` / `admin123` (change it under My account).

## Two roles

| Role   | Who                     | Routes |
|--------|-------------------------|--------|
| public | Every visitor, no login | `/`, `/about`, `/practice-areas`, `/practice-areas/:slug` (trademark-registration, patent, copyright-registration, design-registration, company-registration, certifications, contracts, disputes), `/blogs`, `/blogs/:id` (old `/publications` links redirect), `/contact` (`?tab=book`, `?service=…`), `/legal/:tab`, `/assistant`, `/careers` |
| admin  | Signed-in firm staff    | `/admin` (dashboard), `/admin/leads`, `/admin/visitors`, `/admin/blogs`, `/admin/blogs/:id` (`new` for a new one), `/admin/newsletter`, `/admin/chatbot`, `/admin/users`, `/admin/settings`, `/admin/account` |

Admin routes are wrapped in `RequireRole` ([src/state/AuthContext.jsx](src/state/AuthContext.jsx)); anyone not signed in is sent to the login page.

### Users, roles and permissions (Admin → Users & roles)

- **People:** the owner (or anyone whose role includes *Users & roles*) adds people with a name, email, role and a temporary password, then sends them the sign-in details. They choose their own password after signing in. People can be edited, suspended, given a new temporary password, or removed.
- **Roles:** each role is a set of areas — Leads, Blogs, Newsletter, Visitors, Chatbot & WhatsApp, Settings, Users & roles. Leads can be *all leads* or *only those assigned to them* (matched to their name in Settings → Lawyers). Built-in roles: Owner (fixed, full access), Administrator, Lawyer, Content editor and Marketing; roles can be edited, duplicated, added and deleted.
- Each page is wrapped in `Gate` ([src/pages/admin/AdminLayout.jsx](src/pages/admin/AdminLayout.jsx)); the menu and dashboard only show what the role allows. Definitions are in [src/lib/access.js](src/lib/access.js).
- Accounts are stored with the rest of the admin data in the browser (passwords as SHA-256 hashes). For people to sign in from their own devices, accounts and data have to move to a server, which must then check permissions on every request.

## How the pieces connect

- **Leads**: contact query, consultation booking, service-page form, chatbot call-back, WhatsApp hand-off and the DPDP data-rights form all create a lead that shows up in Admin → Leads.
- **Blogs**: written in Admin → Blogs. Published (or scheduled and now due) items appear on the public Blogs page and the home page. A Hindi version shows only after it is marked "reviewed by a lawyer".
- **Newsletter**: footer / form opt-ins add subscribers. Blogs marked "Send to newsletter subscribers" are listed as campaigns. CSV import and export are supported.
- **Settings**: phone, email, address, hours, WhatsApp number and pre-filled message, chatbot greetings, the team shown on the website and the Bar Council disclaimer are edited in the admin and used across the public site.
- **"Tell us what you need" pop-up**: opens by itself for new visitors a few seconds after the disclaimer (delay and on/off in Admin → Chatbot). Visitors can close it (×, Esc or clicking outside). Closed, it returns on their next visit (new tab or browser session); once submitted, it stops appearing. Submissions become leads.
- **Images**: all illustrations in `public/img` (article covers, service banners, hero background, `og-image.png` for link previews) were drawn for this site as SVG — no stock or third-party artwork. Replace them with the firm's own photos any time.
- **Bar Council disclaimer**: visitors confirm "I agree" once before using the site (can be switched off in Admin → Settings).
- **Assistant**: recognises services and links to the matching service page, answers office/hours/contact/fees questions from Settings, and hands off to a lawyer by call-back or WhatsApp.
- **Lead follow-ups**: set a "Follow up on" date on a lead; due and overdue follow-ups show on the dashboard.
- **Languages**: English and Hindi are built in ([src/data/i18n.js](src/data/i18n.js)); 14 international languages (Spanish, French, Chinese, Korean, Italian, Japanese, German, Russian, Portuguese, Arabic, Dutch, Indonesian, Vietnamese and Turkish) use Google Translate.
- **Deploying**: `npm run build` and serve `dist/`. `vercel.json` (Vercel) and `public/_redirects` (Netlify) send every URL to the app so deep links like `/about` work.
- **Cookies**: consent banner + preferences modal; the language choice is only remembered when preference cookies are allowed.

## Visitor statistics (Admin → Visitors)

Shows where visitors come from — by country, world region and city — plus visits per day and the most visited pages.

- `src/lib/analytics.js` sends one anonymous "visit" per page load and a "page" event per route change to `/api/track` (production builds only, never for `/admin`).
- `api/track.js` reads the visitor's country and city from Vercel's request headers and adds 1 to daily counters in Upstash Redis. No IP address, cookie or visitor ID is stored. Bots are ignored.
- `api/stats.js` returns the report to the dashboard; it needs the `STATS_KEY` secret.
- "New visitors" are only counted for visitors who accepted analytics cookies (nothing is written to anyone else's device).

**Turn it on (once, in the Vercel project):**
1. Storage → Create → **Upstash Redis** (free plan is enough) → connect it to this project. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
2. Settings → Environment Variables → add `STATS_KEY` with a long random value.
3. Redeploy. In Admin → Visitors, enter the same `STATS_KEY` once; it is remembered in that browser.

Until then — and always when running locally — the Visitors page shows clearly labelled demo data.

## Before going live

This build has **no backend**. Data lives in the browser's `localStorage` ([src/state/DataContext.jsx](src/state/DataContext.jsx)) and the admin password is checked in the browser. To launch:

1. Replace `login` in `AuthContext.jsx` with a real auth API, and check the admin role on the server for every admin request.
2. Replace the actions in `DataContext.jsx` (`addLead`, `savePublication`, `subscribe`, …) with API calls. Components only use those actions, so the UI does not need to change.
3. Send email/WhatsApp lead alerts and newsletters from the server (e.g. an email service and the WhatsApp Business API).
4. Fill in the bracketed placeholders (`[number]`, `[Office address]`, team names, FAQ answers, legal-page values) and have the firm review the legal pages.
5. Configure the host to serve `index.html` for all routes (SPA fallback).
