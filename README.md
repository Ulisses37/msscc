![MSSCC Logo](./docs/images/msscc-logo.png)

# MSSCC Website

A bilingual (English/Japanese) website and admin portal for the [Matsuyama-Sacramento Sister City Corporation](https://msscc1.org) (MSSCC), built to replace the organization's Squarespace site. Built by **SCRUM Lords** as a CSUS Computer Science Senior Project (Spring 2026 to Fall 2026).

## Table of Contents

- [Project Status](#project-status)
- [Features](#features)
  - [Public Site](#public-site)
  - [Admin Portal](#admin-portal)
  - [Security and Privacy](#security-and-privacy)
- [Project Motivation](#project-motivation)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Data Model](#data-model)
- [Product Preview](#product-preview)
- [Developer Instructions](#developer-instructions)
  - [Prerequisites](#prerequisites)
  - [Quick Start](#quick-start)
  - [Configuration](#configuration)
  - [Seeding a New Database](#seeding-a-new-database)
  - [Repository Structure](#repository-structure)
  - [Documentation](#documentation)
  - [Contributing](#contributing)
  - [AI Assistant (Cline)](#ai-assistant-cline)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project History](#project-history)
- [Team](#team)
- [License](#license)

## Project Status

**Live at [msscc1.org](https://msscc1.org) and in use by MSSCC.** The frontend is hosted on Netlify, the backend and PostgreSQL database on Railway, and website media on Cloudflare R2. MSSCC admins manage the site's content and records through the admin portal.

- Development ran from March to November 2026 over nine sprints, with 254 pull requests merged into `main`.
- The project is handed over to MSSCC in December 2026.

> [!NOTE]
> The live site runs from its own repository, [`msscc-dev/msscc`](https://github.com/msscc-dev/msscc), not from this one. Until handover, that repository is copied from `main` of this repository ([`Ulisses37/msscc`](https://github.com/Ulisses37/msscc)), where the team develops. Changes reach the live site only after they are merged here and copied over.

## Features

### Public Site

Every public page is available in English (`/en`) and Japanese (`/ja`), with a language toggle and layouts for phones, tablets, and desktops.

- **Home, About, and Partners pages:** text and images edited from the admin portal, the Board of Directors, partner, donor, and sponsor listings with logos, and a rotating background gallery of photos chosen by admins.
- **Events:** upcoming events with a calendar, search, and upcoming/past filters; event pages with a map, a Google Calendar link, and an image gallery; and a searchable archive of past events.
- **Volunteering:** volunteer shifts for each event; a signup form with spam protection and capacity checks; confirmation, reminder, and event-change emails; and a link that lets volunteers edit or cancel their signup.
- **Donations** (Support page): one-time donations through Stripe Checkout, with suggested amounts, a custom amount, an optional contribution toward processing fees, an anonymous option, and an emailed receipt.
- **Memberships:** online membership payment through Stripe with a cost summary, a payment result page that handles delayed confirmations, an emailed receipt, an optional renewal reminder before a membership expires, and a downloadable printable membership form.
- **Mailing list:** signup with email confirmation (double opt-in). Unsubscribes made from emails are synced back to the site.

### Admin Portal

Admins sign in at `/admin` with their email and password. Executive admins can use every section; other admins see only the sections their permissions allow. The portal is in English.

- **Dashboard:** site visits, donation and membership analytics, storage usage, previews of the public pages, and a list of the pages each admin can manage.
- **Edit Pages:** a block editor for page text and images in both languages, with one-click DeepL translation, a DeepL usage meter, bold and italic formatting, image upload, cropping, sizing, and alignment, block reordering, and a preview mode.
- **Events:** create, edit, duplicate, and delete events; pick and crop thumbnails; add event images; manage volunteer shifts and signups; export volunteer lists; and optionally announce new events to the mailing list.
- **Directors and Partners:** manage Board of Directors entries and partner, donor, and sponsor listings, with photos and logos.
- **Media:** upload, browse, and delete images, and choose which photos appear in the site's gallery. Uploads are checked and optimized, deleting an image that is in use asks for confirmation, and the site shows a placeholder wherever a deleted image was used.
- **Memberships and Donations:** searchable, sortable, paginated tables with detail views that refresh when records change; CSV and Excel export; manual entry of single records; and CSV import with a review step for historical records.
- **Permissions:** executive admins create, edit, and delete admin accounts and choose which sections each account can use. New admins receive an emailed link to set their password, and any admin can reset a forgotten password by email.
- **Documentation & Help:** in-app guides for each admin page and a form for sending support requests.

### Security and Privacy

- Donor and member names, emails, phone numbers, and addresses are encrypted in the database with a rotatable key ring (`FIELD_ENCRYPTION_KEYS`). Anonymous donations do not keep the donor's name or address.
- Admin sessions use short-lived access tokens and rotating refresh tokens stored in an HttpOnly cookie. Django's built-in `/admin/` site is turned off outside local development.
- Public volunteer signups are rate-limited per IP address. Stripe and Resend webhooks are signature-checked, and the scheduled-job endpoints require a shared secret.
- Online payments, email, event announcements, and membership reminders can each be switched off with an environment variable. The site then reports the feature as unavailable instead of failing.

## Project Motivation

MSSCC was paying about \$40/month for Squarespace, a general-purpose site builder with no bilingual support, no admin portal, and no payment integration suited to a non-profit. During planning, the replacement stack was estimated at **about \$6 to \$13/month** in fixed costs (Railway for the backend and database, Cloudflare R2 for storage), with Stripe fees charged only on actual transactions and no monthly platform fee.

Beyond cost, the stack was chosen to match the project's specific requirements:

- **Next.js + Django:** a clear split between a fast public site and a structured REST API backend, with JWT authentication between them
- **PostgreSQL:** stores English and Japanese content side by side, so the site needs no separate translation service at runtime
- **Cloudflare R2:** S3-compatible object storage with no egress fees, which keeps image hosting costs near zero regardless of traffic
- **DeepL API:** called only when an admin translates content; translations are saved in the database, and the admin dashboard shows the remaining DeepL allowance
- **Stripe:** card payments with no monthly fee, and discounted processing available to eligible non-profits
- **Netlify + Railway:** simple Git-based deploys, suited to a student team handing the site to a non-technical organization

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, next-intl |
| Backend | Django 6.0, Django REST Framework, SimpleJWT, Gunicorn |
| Database | PostgreSQL |
| Media storage | Cloudflare R2 (production), MinIO (development), through django-storages |
| Payments | Stripe (Checkout for donations, Payment Element for memberships) |
| Email | Resend (transactional email and mailing list) |
| Translation | DeepL API |
| Maps | Google Maps Embed API |
| Frontend hosting | Netlify |
| Backend and database hosting | Railway |
| Quality checks | pytest, Jest, Ruff, ESLint, TypeScript, GitHub Actions |

## Architecture

```mermaid
flowchart LR
    browser(["Visitors and admins"])
    netlify["Next.js frontend<br/>Netlify"]
    django["Django REST API<br/>Railway"]
    pg[("PostgreSQL<br/>Railway")]
    r2[("Cloudflare R2<br/>website media")]
    deepl["DeepL API"]
    stripe["Stripe"]
    resend["Resend"]
    cron["Scheduler<br/>Railway cron"]

    browser --> netlify
    browser -- "Stripe.js payment forms" --> stripe
    browser -- "images" --> r2
    netlify -- "REST API with JWT" --> django
    netlify -- "translation API routes" --> deepl
    django --> pg
    django -- "uploads" --> r2
    django -- "payments" --> stripe
    stripe -- "webhooks" --> django
    django -- "emails" --> resend
    resend -- "unsubscribe webhook" --> django
    cron -- "reminder triggers" --> django
```

The frontend calls the backend at `NEXT_PUBLIC_API_URL`. DeepL is called from Next.js API routes (`frontend/app/api/`) so its key stays on the server. The backend has no background worker; reminder emails run when an external scheduler calls the protected trigger endpoints.

## Data Model

Overview of the main tables and their relationships. Field-level diagrams for each domain, plus notes on encrypted columns and legacy apps, are in [Database schema](./docs/database-schema.md).

```mermaid
erDiagram
    ADMIN_USER_ACCOUNTS ||--o{ DONATION_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS ||--o{ MEMBERSHIP_IMPORT_BATCH : "creates"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_GROUP : "in_groups"
    ADMIN_USER_ACCOUNTS }o--o{ AUTH_PERMISSION : "has_permissions"

    PAGE ||--o{ CONTENT : "has_content"
    MEDIA_ASSET ||--o{ CONTENT : "used_by"
    MEDIA_ASSET ||--o{ STATIC_IMAGE : "backing_asset"

    MEDIA_ASSET ||--o{ EVENT : "thumbnail"
    EVENT ||--o{ EVENT_IMAGE : "additional_images"
    MEDIA_ASSET ||--o{ EVENT_IMAGE : "image_asset"
    EVENT ||--o{ VOLUNTEER_SLOT : "has_slots"
    VOLUNTEER_SLOT ||--o{ VOLUNTEER_SIGNUP : "receives"

    DONATION_IMPORT_BATCH ||--o{ DONATION : "imported_as"
    MEMBERSHIP_IMPORT_BATCH ||--o{ MEMBERSHIP : "imported_as"
    MEMBERSHIP ||--o{ MEMBERSHIP_ANNUAL_HISTORY : "annual_states"

    MEDIA_ASSET ||--o{ BOARD_MEMBER : "photo"
    MEDIA_ASSET ||--o{ PARTNER : "logo"
```

Standalone tables with no foreign keys are not shown: `SUBSCRIBER` (mailing list), `ADMIN_SUPPORT` (support requests), `DAILY_VISIT` and `STORAGE_USAGE_SNAPSHOT` (dashboard analytics), and `ADMIN_TABLE_REVISION` (admin table refresh).

## Product Preview

Selected screens from the public website and the admin portal.

### Public Pages

![Public Home Page](./docs/images/home_page.png)

![Public Events Page](./docs/images/events_page.png)

![Public Donor Page](./docs/images/donor_page.png)

### Admin Pages

![Admin Dashboard](./docs/images/admin_dashboard.png)

![Admin Edit Pages Page](./docs/images/admin_edit_pages.png)

![Admin Permissions Page](./docs/images/admin_permissions.png)

## Developer Instructions

### Prerequisites

- Git
- Python 3.12 (pinned in `backend/.python-version`)
- Node.js 22 (pinned in `frontend/.nvmrc`)
- A PostgreSQL database and an S3-compatible bucket for media. Running PostgreSQL and MinIO locally in Docker is the simplest option.
- PowerShell for the git hook installer (`pwsh` on macOS and Linux)
- Accounts and keys for any services you want to run locally: Stripe (test mode), Resend, DeepL, and Google Maps. Each is optional.

### Quick Start

The [Developer Setup Guide](./docs/MSSCC_Dev_Setup_Guide.md) covers every step in detail for Windows and macOS, including storage, git hooks, JetBrains, and common issues. The short version:

**Backend** (Windows PowerShell, from the repo root):

```powershell
cd backend
py -3.12 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
copy .env.example .env        # then fill in the values
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_all     # starter pages and images, see Seeding below
python manage.py runserver
```

On macOS or Linux, create the venv with `python3.12 -m venv venv`, activate it with `source venv/bin/activate`, and copy the file with `cp .env.example .env`.

**Frontend** (in a second terminal, from the repo root):

```powershell
cd frontend
npm install
copy .env.local.example .env.local   # then fill in the values
npm run dev
```

Then open:

| URL | What it is |
|---|---|
| `http://localhost:3000/en` | Public site |
| `http://localhost:3000/admin` | Admin portal (sign in with the superuser you created) |
| `http://127.0.0.1:8000/health/` | Backend health check |
| `http://127.0.0.1:8000/admin/` | Django's built-in admin (local development only) |

`createsuperuser` makes an executive admin, which can use every section of the portal and create other admin accounts.

### Configuration

Backend variables live in `backend/.env` (template: [`backend/.env.example`](./backend/.env.example)). Frontend variables live in `frontend/.env.local` (template: [`frontend/.env.local.example`](./frontend/.env.local.example)). Never commit either file.

Optional features can be switched on and off independently. When `STRIPE_ENABLED`, `EMAIL_ENABLED`, or `NEXT_PUBLIC_PAYMENTS_ENABLED` is blank, the feature is on if its key is set; an explicit `false` turns it off even when a key is present. Announcements and reminders stay off unless set to `true`, and they also need email turned on.

| Feature | Backend variables | Frontend variables | When turned off |
|---|---|---|---|
| Online payments | `STRIPE_ENABLED`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | `NEXT_PUBLIC_PAYMENTS_ENABLED`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Donation and membership pages say online payment is unavailable. Manual entry still works. |
| Email | `EMAIL_ENABLED`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FRONTEND_URL`, plus `RESEND_SEGMENT_ID` and `RESEND_WEBHOOK_SECRET` for the mailing list | | Password reset, admin invitations, receipts, volunteer emails, and mailing-list signup are unavailable. Volunteer signups still save. |
| Event announcements | `EVENT_ANNOUNCEMENTS_ENABLED` | | Off by default. New events are not emailed to the mailing list. |
| Membership reminders | `MEMBERSHIP_REMINDERS_ENABLED` | | Off by default. A dry run still lists who would be reminded. |
| Scheduled jobs | `TRIGGER_API_KEY` | | The trigger endpoints reject every request. |
| Translation | | `DEEPL_API_KEY` | Translate buttons report that translation is unavailable. |
| Event maps | | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | Event pages hide the map. |

Media storage (`S3_*` on the backend, `MEDIA_PUBLIC_HOST` on the frontend), the database (`DB_*` locally, `DATABASE_URL` when hosted), `DJANGO_SECRET_KEY`, and `FIELD_ENCRYPTION_KEYS` are required.

To see which backend services are configured without printing any values, run `backend\venv\Scripts\python.exe backend/check_services.py` from the repo root (macOS/Linux: `backend/venv/bin/python backend/check_services.py`). It reads only variables already in its environment, not the `.env` file.

### Seeding a New Database

After migrations, `seed_all` sets up a new site by running `seed_pages`, `seed_static_media`, `seed_board_members`, `seed_partners`, and `populate_page_content` in that order. It writes to the configured database and uploads bundled images to the configured bucket, so check where your `.env` points first.

```powershell
backend\venv\Scripts\python.exe backend/manage.py seed_all --dry-run   # list the commands only
backend\venv\Scripts\python.exe backend/manage.py seed_all
```

Running it again is safe: each command skips or preserves existing records. See [Run all website seed commands](./docs/MSSCC_Dev_Setup_Guide.md#run-all-website-seed-commands) for each command's options.

### Repository Structure

```
msscc/
├── .cline/, .clinerules/   # Cline rules, skills, and secret guard
├── .github/                # CI workflow and pull request template
├── backend/                # Django project
│   ├── config/             # Settings (base, development, production, test), URLs, field encryption
│   ├── accounts/           # Admin accounts, JWT auth, password reset, permissions
│   ├── admin_support/      # Support requests sent from the admin portal
│   ├── board_members/      # Board of Directors
│   ├── content/            # Bilingual page content blocks
│   ├── donations/          # Donations, memberships, CSV import, expiry reminders
│   ├── emails/             # Email provider layer (Resend), templates, mailing list
│   ├── events/             # Events, event images, volunteer shifts and signups, reminders
│   ├── media/              # Media assets, static images, storage usage, seed images
│   ├── page/               # Editable pages and site seed commands
│   ├── partners/           # Partners, donors, and sponsors
│   ├── payments/           # Stripe checkout and webhooks
│   ├── site_analytics/     # Daily visit counts and storage usage
│   ├── admin_users/, static_image/, translations/,
│   │   volunteer_signup/, volunteer_slots/   # Legacy apps kept for migration history
│   ├── check_services.py   # Service configuration diagnostic
│   └── Procfile            # Gunicorn start command for Railway
├── frontend/               # Next.js 14 app
│   ├── app/[locale]/       # Public pages (en, ja)
│   ├── app/admin/          # Admin portal
│   ├── app/api/            # DeepL translation and usage routes
│   ├── components/         # UI, layout, admin, events, membership, payments, volunteers
│   ├── context/, hooks/    # Auth context and shared hooks
│   ├── services/           # API service layer
│   ├── messages/           # English and Japanese UI strings
│   ├── i18n/               # next-intl locale routing
│   └── types/              # Shared TypeScript types
├── docs/                   # Setup, deployment, schema, testing, and admin guides
├── scripts/                # Recorded test runs and run comparisons
└── netlify.toml            # Netlify build settings
```

### Documentation

| Guide | What it covers |
|---|---|
| [Developer Setup Guide](./docs/MSSCC_Dev_Setup_Guide.md) | Local setup on Windows and macOS, seeding, git hooks, tests, event announcement emails |
| [Staging deployment](./docs/staging-deployment.md) | Railway and Netlify setup, hosted environment variables, first-run commands, smoke checks, enabling Stripe and email |
| [Database schema](./docs/database-schema.md) | Entity-relationship diagrams for every domain |
| [Coding Style Guide](./docs/coding-style-guide.md) | Enforced and expected code style for the backend and frontend |
| [Test Procedure](./docs/testing/PROCEDURE.md) | Running, recording, and comparing test runs; CI and the pre-push stage |
| [Test Coverage Notes](./docs/testing/COVERAGE.md) | What the automated tests do and do not cover |
| [Payment browser test matrix](./docs/testing/payment-browser-matrix.md) | Manual Stripe test-mode checks across browsers |
| [Manual membership and donation entry](./docs/manual-financial-entry.md) | Adding single records by hand in the admin portal |
| [Membership CSV import](./docs/membership-csv-import.md) | Membership import template, review, and recovery |
| [Donation CSV import](./docs/donation-csv-import.md) | Donation import template, review, and saved results |
| [Membership expiry reminders](./docs/membership-expiry-reminders.md) | Reminder command, scheduling, provider limits, launch checklist |

### Contributing

- Branch per Jira story: `type/SCRUM-<storyID>-short-description`, where the type is `feature`, `fix`, `chore`, or `docs`. Never commit to `main` directly.
- Commits follow Conventional Commits with the subtask ID: `feat(SCRUM-379): add AdminUser model`. With no subtask ID, drop the parentheses: `chore: move README to repo root`.
- One pull request per story, titled `[SCRUM-<storyID>] Short title`, with the [pull request template](./.github/PULL_REQUEST_TEMPLATE.md) filled in. A teammate approves, then the PR is squash-merged.
- Model changes include their migrations, and environment variable changes include the matching `.env` template update.

The [Coding Style Guide](./docs/coding-style-guide.md) has the full conventions.

### AI Assistant (Cline)

The team uses [Cline](https://docs.cline.bot) in VS Code. Project rules, skills, and access guards are committed to the repo so everyone's Cline follows the same conventions.

| Path | Purpose |
|---|---|
| `.clinerules/*.md` | Always-on rules: security and command approval, project context, Git/Jira workflow, docs updates, testing conventions. Frontend and backend style rules load only when working in those folders. |
| `.cline/skills/` | On-demand skills: `stripe-webhook-testing`, `django-migrations`, and `run-checks` (read-only lint, type-check, and test sweep that never applies fixes). |
| `.clinerules/hooks/` | `PreToolUse` hook (`PreToolUse.ps1` on Windows) that blocks any read, edit, or command touching `.env` files, keys, or the guard itself. Logic lives in `.cline/guards/secret-guard.mjs` and needs Node.js on PATH. |
| `.clineignore` | Keeps secrets, dependencies, and build output out of Cline's automatic context. Not an access boundary on its own; the hook is. |

#### Setup

1. Open the **repo root** (`msscc/`) as the VS Code workspace. Opening only `frontend/` or `backend/` skips the rules.
2. In Cline's settings, turn on **Enable Hooks** (Settings, Features) and, if shown, **Skills**.
3. Click the scale icon below the Cline chat box. Confirm the seven rules, three skills, and the `PreToolUse` hook are listed and toggled on. If a rule or skill seems ignored, come back to this panel and check it is switched on.
4. Check your personal global rules and skills folders (`Documents\Cline\Rules` and `%USERPROFILE%\.cline\skills` on Windows). A global skill with the same name as a project skill overrides it.
5. Verify the guard: create a decoy with `Set-Content backend\hooktest.pem "not-a-real-key"`, then start a new Cline task and ask it to read the file. Tell it this is a hook test and the file holds a dummy value, or it may refuse on its own. It might still refuse or push back afterwards. Keep trying until it works. You might have to start multiple new chats. The hook should run and the reply should show "Aborted"; Cline does not display the block reason in chat. If Cline shows the file's contents instead, hooks are not running; tell the team before using Cline on this repo. Delete the decoy afterward with `Remove-Item backend\hooktest.pem`.

#### Auto-approve settings

Code changes always need your approval, and so does every command.

| Setting | Value |
|---|---|
| Read files | On |
| Edit files | Off |
| Execute commands | Off |
| Fetch web content | Off |
| Use MCP servers | Off |
| YOLO mode | Off |

Older Cline versions had separate Execute safe commands and Execute all commands options. Keep both off there too. "Execute safe commands" relied on the model's judgment of what was safe.

Our own test on the single toggle showed it ran `curl.exe --version`, which `.clinerules/security.md` lists as needing approval, with no prompt, and the maintainers have not documented what it approves (v4.1.7 and later). Leave it off.

The command list in `.clinerules/security.md` tells Cline which commands are safe to propose.

## Testing

Backend tests use `pytest` against an in-memory SQLite database, never a shared Postgres. Frontend tests use `Jest`, colocated with the file they test.

```powershell
# Backend, from the repo root
backend\venv\Scripts\python.exe -m pytest backend
```

```bash
# Backend, macOS or Linux, from the repo root
backend/venv/bin/python -m pytest backend
```

```powershell
# Frontend tests, from the repo root
npm --prefix frontend test
```

**Before opening a PR**, run these by hand: `npm --prefix frontend run lint`, `npx --prefix frontend tsc --noEmit -p frontend`, and `backend\venv\Scripts\python.exe -m ruff check backend` (macOS/Linux: `backend/venv/bin/python -m ruff check backend`). Linting all of `backend/` is expected to pass. The `run-checks` Cline skill (`.cline/skills/run-checks/`) runs the same set and reports a table.

**Git hooks.** At commit time the pre-commit hook runs Ruff (with `--fix`) on staged backend Python files, and ESLint on the whole frontend whenever any frontend file is staged. Before a push, the pre-push hook runs `ruff check backend` over the whole backend and `makemigrations --check` pinned to test settings (so it needs `backend/.env` for the secret key and encryption keyring, but no running database). Run `pre-commit install` and `pre-commit install --hook-type pre-push` once per clone to enable them. The [Developer Setup Guide](./docs/MSSCC_Dev_Setup_Guide.md#121-install-the-git-hooks) also installs a post-merge hook that reinstalls dependencies when they change.

**CI.** `.github/workflows/ci.yml` runs on pull requests and on pushes to `main`: `lint-backend`, `lint-frontend`, `makemigrations-check`, `test-backend` (pytest plus a JUnit artifact) and `test-frontend` (Jest, `tsc --noEmit` and ESLint, plus a Jest JSON artifact). Backend tests use in-memory SQLite and dummy service values, so the test jobs read no repository secret. See [Test Procedure](./docs/testing/PROCEDURE.md), sections 9 and 10, for what CI runs, the branch protection settings to enable, and how to match a CI failure to a local command.

## Deployment

The hosted services below deploy from the live repository, `msscc-dev/msscc`, not from this one (see [Project Status](#project-status)).

| Part | Host | Setup |
|---|---|---|
| Frontend | Netlify | Built from `frontend/` by the root `netlify.toml` (Node 22, `npm run build`). Keep Netlify's Next.js runtime enabled, because translation uses Next.js API routes. |
| Backend | Railway | Root directory `/backend`, settings module `config.settings.production`, pre-deploy command `python manage.py migrate --noinput`, Gunicorn start command from `backend/Procfile`, health check at `/health/`. |
| Database | Railway PostgreSQL | Connected to the backend through `DATABASE_URL`. |
| Media | Cloudflare R2 | Public bucket for website images, served from the hostname in `S3_PUBLIC_DOMAIN`. |
| Scheduled emails | Railway cron | POSTs to `/api/trigger/event-reminders/` and `/api/trigger/membership-reminders/` with an `X-API-Key` header. |

[Staging deployment](./docs/staging-deployment.md) is the step-by-step guide: every hosted environment variable, first-run commands, smoke checks, and how to turn on Stripe and email. Use the same steps for production, with production credentials and a database and R2 bucket of its own. Scheduling for reminder emails is described in [Membership expiry reminders](./docs/membership-expiry-reminders.md#scheduling).

Operating notes:

- **First admin account.** Django's built-in admin is off in hosted settings. Create the first executive admin with `python manage.py createsuperuser` from the Railway service shell. Further admins are invited from the Permissions page, which needs email turned on.
- **Webhooks.** Stripe sends events to `/api/payments/webhook/`. Resend reports unsubscribes to `/api/emails/webhooks/resend/`.
- **Encryption keys.** Back up `FIELD_ENCRYPTION_KEYS` somewhere safe. Without them, encrypted donor and member details cannot be read, even from a database backup.
- **Migrations.** Back up the database before deploying a change that includes migrations. Reverting the code does not undo database changes.

## Project History

The project ran across two semesters and nine sprints.

### Spring 2026 (Sprints 1 to 4)

- **March:** requirements review with MSSCC, the project charter, and the tech stack decision; the repository scaffold and first page templates.
- **April:** public styling, navigation, banner, and the English/Japanese language toggle; the admin layout and first membership and donation tables; the Django backend with PostgreSQL and media storage; JWT login and password reset; API endpoints for events, partners, and board members; the first page editor with DeepL translation; event list and detail pages; volunteer signup; and the admin Permissions page.
- **May:** project documentation, this README, and product screenshots.

### Fall 2026 (Sprints 5 to 9)

- **September:** saving in the page editor and bilingual content fields; consolidated backend apps; admin management of partners, events, and volunteer shifts; the event calendar, maps, and Google Calendar links; membership and donation tables with search, sorting, detail views, and export; the Stripe payment service and donation form; the shared email service with volunteer confirmation and event reminder emails; and admin account management.
- **October:** Stripe membership payments and payment result pages; media management and the public gallery; the mailing list with double opt-in; mobile layouts across the site and portal; the site footer; linting, git hooks, and test tooling; encryption of donor and member details; anonymous donations, suggested amounts, and processing-cost contributions; emailed receipts; dashboard analytics; the admin documentation page; the DeepL usage meter; and past-event search.
- **November:** manual entry and CSV import for memberships and donations; volunteer spam protection, capacity checks, and export; duplicating events; event announcement and membership reminder emails; finance analytics; tests automated in CI; rotating refresh tokens; the staging deployment on Railway and Netlify; seed commands for a new database; and fixes and polish from sprint reviews.
- **December:** the site is in use by MSSCC, and the project is handed over.

## Team

**SCRUM Lords** | CSUS Computer Science, Senior Project Spring to Fall 2026

Gina Kim · Ulisses Arredondo · Lucas Bilyk · Keav'n Lor · Sang Nguyen · David Nam · Cole Tanner

**Product Owner:** Bryan Fisher, President, Matsuyama-Sacramento Sister City Corporation  
**CTO:** Robert Martinez

## License

Source code and documentation are delivered to MSSCC upon project completion per the terms of the CSUS Senior Project agreement. The CSUS Computer Science Department reserves the right to use project materials as examples of student work.
