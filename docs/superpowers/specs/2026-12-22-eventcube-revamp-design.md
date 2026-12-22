# EventCube Revamp — Design

Date: 2026-12-22
Owner: Freddy Rendon (GitHub: freddyrendon)
Repo: github.com/freddyrendon/EventCube (public), local clone at ~/EventCube

## Intent and why

EventCube is Freddy's Eventbrite-style events app (Rails + React/Redux, built 2022–2024). It is a
**portfolio piece**: recruiters and interviewers will open the live site, click around, and may read
the code and the GitHub history. Today it doesn't run on a current machine, has no working security,
and is missing the core thing Eventbrite does (tickets).

The revamp has two goals of equal weight:

1. **The product:** a live, polished, responsive events app that holds up when a stranger clicks
   around — anyone can browse, signed-in users can get tickets, hosts can run their events.
2. **The visible process:** all work happens through GitHub issues, pull requests and code reviews
   on Freddy's repo, so the history and his GitHub contribution stats show steady, professional work.

## Goals

- Runs locally on Freddy's Mac (Apple Silicon) and is deployed live on Render.
- Modern stack, upgraded from the existing code (see Approaches).
- Features (user-facing):
  - **Public browsing**: home page and event pages work logged out. Filter by category, date
    ("Today", "This weekend", "This month", or a range), and city; keyword search; pagination.
  - **Event page**: hero image, title, real date/time (start and end, time zone), venue + address,
    host card, description, category, "Get tickets" panel showing ticket types, price, and remaining
    count; sold-out and past-event states; "Save" (like) toggle.
  - **Ticketing**: each event has one or more ticket types (name, price — 0 = free, quantity,
    sales end). Checkout = pick quantities → confirm → order created. No real payment processing;
    paid tickets show a clear "demo checkout — no card charged" note. Overselling is prevented
    server-side. Per-order limit (e.g. 10).
  - **My Tickets**: upcoming and past orders, each with event, ticket lines, and an order code;
    cancel an upcoming order (returns inventory).
  - **Saved events** page (the existing likes, kept).
  - **Organizer dashboard**: list of my events (upcoming/past/draft-free — publish is immediate),
    per event: tickets sold / capacity, revenue (demo), attendee list. Create / edit / delete event
    with ticket types and photo upload. Only the host can edit, delete, or see attendees.
  - **Auth**: sign up, log in, log out, one-click **demo login** (kept), with the demo account
    seeded as both a host and an attendee so every feature can be shown immediately.
- Fresh, original visual design (not Eventbrite's assets), responsive down to phone width.
- Realistic seed data: ~40 events across categories and a few cities, dates rolling relative to
  "today" so the site never looks stale, images that are free to use.
- Tests: backend request/model tests covering auth, permissions, ticket inventory; a few frontend
  component/flow tests; CI on GitHub Actions running both on every PR.
- A real README: screenshots, live link, demo login, stack, features, how to run locally.

## Non-goals

- Real payments (Stripe etc.), emails, refunds beyond cancelling.
- Seat maps, recurring events, promo codes, multi-host organizations, following organizers.
- Native mobile app.
- TypeScript rewrite or framework switch (rejected — see Approaches).

## Anti-goals (would make it a failure even if it "works")

- Anything a recruiter can break by clicking: another user's event editable, a crash on a
  logged-out page, an empty home page, a broken image, a stale "2022" date.
- Copied Eventbrite branding: their logo SVG and hero text in `home.jsx`, `eventbrite.jpeg`, the
  copied Qualtrics survey banner. These come out.
- Work landing as a few giant commits straight on `main` — defeats goal 2.
- Fake-looking GitHub activity: no empty or trivial PRs/issues to pad numbers. Each issue is a real
  piece of work; each PR is reviewable and does what it says.

## Constraints

- Mac, Apple Silicon. No Homebrew; no system Postgres; system Ruby is 2.6. Docker Desktop is
  installed (`~/.docker/bin`). Node 26 at `~/.local/opt/node`. `gh` authenticated as freddyrendon.
- Commits authored as `Freddy Rendon <98502642+freddyrendon@users.noreply.github.com>` (repo-local
  git config) so they count on his profile; same identity his other repo uses.
- Hosting: Render (the app was previously set up for it). Prefer free-tier: one web service +
  Postgres. Photos need persistent storage — Render's disk is ephemeral, so use S3-compatible
  storage (existing app already uses `aws-sdk-s3`); seed images may be served from public URLs.
- Existing data in production is disposable (seed data only).

## Approaches considered

- **A. Modernize in place (chosen by Freddy).** Upgrade to current Rails / React, keep the
  Rails-API + React SPA shape, fix and extend. Keeps his commit history and his code; tells a
  "rescued and grew a real codebase" story.
- B. Rewrite in Next.js + TypeScript. Modern résumé stack, but almost none of his code survives and
  it reads as a new project.
- C. Keep Rails, rewrite the frontend in TypeScript. Most work; payoff over A is mainly the
  TypeScript line.

## Decided how

- Stack: current Rails 8 (API endpoints under `/api` + one HTML root page), Postgres, React 18+,
  React Router (current major), Redux kept but moved to Redux Toolkit (the existing code is Redux —
  modernize, don't replace), a modern bundler replacing raw webpack 5 config. Jbuilder may stay.
- Data model changes:
  - Events get real `starts_at` / `ends_at` (timestamptz) + `time_zone`, `venue_name`, `address`,
    `city`, proper `category_id` FK to a renamed `Category` model. Old string date columns migrated
    then dropped.
  - New: `ticket_types` (event, name, price_cents, quantity, sales_end_at), `orders` (user, event,
    code, status), `order_items` (order, ticket_type, quantity). The unused `registrations` table
    is replaced by orders.
  - Likes keep, with a unique (user, event) index.
- Security: every write endpoint requires login; host is always `current_user`, never a param;
  ownership checks on update/delete/attendees; CSRF protection on (the `skip_before_action` comes
  out); strong params; inventory checked in a transaction with row lock.
- Workflow (goal 2):
  - Every unit of work is a GitHub **issue** (labels by type/area, a milestone per phase).
  - Work on a branch `feat/<issue#>-short-name` (or `fix/`, `chore/`), small focused commits.
  - Open a **PR** with a template, `Closes #N`, screenshots for UI changes; CI must pass.
  - Each PR gets a **code review** posted on it (real findings, fixed in follow-up commits on the
    branch). Note for Freddy: GitHub does not let you *approve* your own PR, and reviews on your
    own PRs may not count toward the "code review" stat the way reviews on others' PRs do.
    Issues, PRs and commits all count.
  - Squash- or merge-commit into `main` (builder's call; merge commits keep per-commit history).
  - No direct pushes to `main` after the first setup PR.
- Phased order (each phase = a milestone, several issues/PRs):
  1. **Foundation**: toolchain runs locally (Docker Postgres), upgrade Ruby/Rails/gems and JS
     deps/bundler, CI, PR/issue templates, README skeleton.
  2. **Security & data model**: auth on endpoints, ownership, CSRF, Category fix, real dates, seeds.
  3. **Public browsing**: logged-out access, filters/search, event page redesign.
  4. **Ticketing**: ticket types in event form, checkout, My Tickets, cancel.
  5. **Organizer dashboard**: my events, sales numbers, attendees.
  6. **Design & polish**: new visual identity, responsive pass, empty/error/loading states,
     accessibility basics, remove Eventbrite assets.
  7. **Ship**: Render deploy, S3 photos, seeded demo, README with screenshots.

## Calls made after builder review (Claude's calls — Freddy can override)

- **Commit email**: noreply address above (GitHub id 98502642 confirmed via `gh api user`). Old
  commits use his Gmail, which is his account email; both count.
- **Photo storage**: development/test switch to local disk (the master key isn't in the clone,
  so the old encrypted AWS credentials can't be read; credentials get regenerated). Production uses
  Cloudflare R2 (S3-compatible, free tier). Freddy creates the R2 bucket/keys at the deploy phase.
  Seed images come from public URLs, so the site works even before R2 is set up.
- **Keeping the demo intact**: seeded events carry a `seeded` flag and can't be deleted or edited
  by anyone (including the demo user — they get a friendly "demo event" message); demo users can
  still create their own events and buy/cancel tickets. A nightly scheduled GitHub Action (free)
  runs a reset that deletes non-seeded content older than 24h and shifts seeded event dates so
  they stay in the future relative to today. Sign-up stays open; photo uploads limited to images
  ≤ 5 MB.
- **Render setup**: the repo gets a `render.yaml` Blueprint + `bin/render-build.sh`; Freddy clicks
  "New Blueprint" in his Render account (Claude has no access to it).

## Freddy's answers (2026-12-22)

- **Reviews/merging**: option (a). Claude opens PRs, posts a real review on each under
  freddyrendon, fixes findings, and merges once CI passes. No second account. Freddy accepts the
  review stat won't move much.
- **Pacing**: spread over ~2 weeks, roughly one phase every day or two. No backdated commits.
- **Render**: start on free tier; Freddy decides on paid ($7 web + ~$6 db) at the deploy phase.
  Plan must handle free-tier limits (sleep, db expiry after 30 days → reseed path).

## Left to the builder

- Exact Ruby install method (e.g. a version manager binary, or running Rails in Docker).
- Bundler choice (Vite via vite_ruby, jsbundling-rails + esbuild, etc.), CSS approach, test
  libraries, component structure, whether to keep Jbuilder.
- Visual design details (palette, type, layout) within "original, polished, responsive".
- Exact issue breakdown inside each phase, as long as each issue is real, reviewable work.
- Image sources for seeds (must be free to use).
