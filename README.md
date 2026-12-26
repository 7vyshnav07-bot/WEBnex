# WEBnex

A stateless, Vercel-ready agency website with a private `/admin` page. No application database or server-side message archive is used.

## Website

- Home, About, Services, Portfolio concepts, Pricing, Contact, and Request pages.
- Responsive layout, an in-page light/dark mode switch, SEO metadata, sitemap, robots rules, and security headers.
- Contact queries and project requests are delivered directly to the configured business inbox through Resend.
- Portfolio concepts are labelled as demos. There are no invented clients, testimonials, or results.

## Admin page

Open `/admin` on the deployed WEBnex site and sign in with `ADMIN_PASSWORD`. The page shows the last 30 days of WEBnex site visits and recent client query/project enquiry emails.

The dashboard retrieves analytics from the Vercel Web Analytics API and messages from Resend's sent email API. WEBnex does not keep a separate database or message archive. These providers retain their own analytics and email records under their service policies. The dashboard is for WEBnex's own website and enquiries; it does not track separate client websites.

To make the dashboard work, enable Web Analytics for the Vercel project and set the Vercel read-only access token and project ID. Set Resend's API key and the business inbox. Add a long unique admin password and session secret. The app signs a 12-hour, HTTP-only session cookie; it stores no admin accounts or sessions in a database. Configure Vercel Firewall rate limiting for `/api/admin/session` and `/api/contact` before public launch.

## Local development

Requirements: Node.js 22 or newer.

1. Copy `.env.example` to `.env.local`.
2. Fill in the variables below. Leave `VERCEL_TEAM_ID` empty for a personal project.
3. Run `npm install` and `npm run dev`.
4. Open `http://localhost:3000` for the website or `http://localhost:3000/admin` for the admin page.

## GitHub and Vercel launch

1. Push the repository from VS Code. `.env.example` is included as a safe template; `.env.local` remains ignored and must not be committed.
2. Import the GitHub repository in Vercel. Use the Next.js preset and the default build command, `npm run build`.
3. Before deploying, enable Web Analytics for the Vercel project.
4. Add these variables in Vercel Project Settings → Environment Variables for Production (and Preview if needed):
   - `NEXT_PUBLIC_SITE_URL` — the final HTTPS domain
   - `NEXT_PUBLIC_BUSINESS_EMAIL` and `BUSINESS_EMAIL` — `7vyshnav07@gmail.com`
   - `RESEND_FROM_EMAIL` — a sender on a domain verified in Resend
   - `RESEND_API_KEY` — Resend API key
   - `ADMIN_PASSWORD` — enter your chosen password in Vercel settings; keep it out of GitHub
   - `ADMIN_SESSION_SECRET` — a new random secret, at least 32 characters
   - `VERCEL_ACCESS_TOKEN` — read-only analytics API token
   - `VERCEL_PROJECT_ID` — this Vercel project ID
   - `VERCEL_TEAM_ID` — only for a team-owned project
5. Deploy, then check the public pages, `/admin` sign-in, and form delivery.

Email forms and dashboard queries need the Resend values. Dashboard traffic needs Web Analytics enabled plus the Vercel token and project ID. The site itself can deploy without these integrations, but their related admin data and email delivery will remain unavailable until configured.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL used in metadata and sitemap |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Public contact address displayed on the website (defaults to `7vyshnav07@gmail.com`) |
| `BUSINESS_EMAIL` | Inbox receiving enquiries and filtering admin email history (defaults to `7vyshnav07@gmail.com`) |
| `RESEND_FROM_EMAIL` | Verified sender identity used by Resend |
| `RESEND_API_KEY` | Server-only Resend credential for sending and listing email |
| `ADMIN_PASSWORD` | Password for the `/admin` page |
| `ADMIN_SESSION_SECRET` | Random secret used to sign admin session cookies |
| `VERCEL_ACCESS_TOKEN` | Server-only read-only token for Web Analytics queries |
| `VERCEL_PROJECT_ID` | Vercel project whose traffic appears in the admin page |
| `VERCEL_TEAM_ID` | Optional team ID for a team-owned Vercel project |

Keep API tokens and admin secrets server-only; never prefix them with `NEXT_PUBLIC_` or commit `.env.local`.

## Privacy and security

- Form submissions are validated and sent by email. The website does not write client messages to a database or storage.
- The admin endpoint checks a signed, HTTP-only session before retrieving provider data. Admin API responses are marked no-store.
- Analytics are aggregated page views and visitors for the WEBnex site. No query text is added to analytics events.
- Email and analytics providers retain their own records. Their retention and privacy policies apply.

## Commands

- `npm run dev` — local development
- `npm run build` — production build
- `npm run lint` — lint source
- `npm test` — run validation tests
