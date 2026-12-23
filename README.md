# EventCube

EventCube is an event discovery and ticketing app inspired by Eventbrite. Browse events by category, date and city, save the ones you like, get tickets, and run your own events from an organizer dashboard.

<p align="center">
  <img src="docs/screenshots/home.png" alt="EventCube home page: a search box over a violet hero, date shortcuts, and popular cities" width="820">
</p>

| Browse with filters | An event page |
|---|---|
| <img src="docs/screenshots/browse.png" alt="Browse page filtered to this month, showing event cards with category covers" width="400"> | <img src="docs/screenshots/event.png" alt="Event page with date, location and a tickets box with General Admission and VIP" width="400"> |
| **My tickets** | **Organizer dashboard** |
| <img src="docs/screenshots/my-tickets.png" alt="My tickets: upcoming orders with codes and a cancelled order" width="400"> | <img src="docs/screenshots/organizer.png" alt="Organizer dashboard: events, tickets sold and demo revenue, with a sold bar per event" width="400"> |

<p align="center">
  <img src="docs/screenshots/organizer-event.png" alt="One event's dashboard: sales by ticket type and the attendee list" width="560">
  &nbsp;
  <img src="docs/screenshots/mobile-home.png" alt="Home page on a phone" width="180">
  <img src="docs/screenshots/mobile-event.png" alt="Event page on a phone: title, then date, venue and tickets" width="180">
</p>

## What works today

- **Browse without an account:** search, and filter by category, date (today, tomorrow, this weekend, next 7 days, this month, in your time zone) and city. Filters live in the URL, so `/events?category=music&date=weekend` can be shared.
- **Event pages** with the time in the event's own time zone, venue and map link, host and category.
- **Save events** (the heart) and see them on **Saved**. Saving, buying and creating ask you to log in and bring you back afterwards.
- **Tickets:** events offer one or more ticket types (free or paid, each with its own quantity). Checkout is a demo, so no card is charged and no money moves. Orders get a code like `EC-7K2Q9M` and show on **My Tickets**, split into upcoming and past, where you can cancel before the event starts.
- **No overselling:** checkout locks the ticket rows it sells from (`SELECT … FOR UPDATE`, in id order so orders can't deadlock) and rechecks what's left inside the transaction. A test races two buyers for the last seat and expects exactly one to get it.
- **Organizer dashboard:** **Organize** lists your upcoming and past events with tickets sold against capacity and demo revenue. Each event has its own page with sales by ticket type and the attendee list (names and order codes only).
- **Your own events:** create and edit them with ticket types and a photo (JPEG, PNG, WebP or GIF up to 5 MB, checked against the file's real content).
- **Accessible and responsive:** skip link, labelled landmarks and forms, visible focus, AA text contrast, and layouts from 375px phones up. Automated [axe](https://github.com/dequelabs/axe-core) checks run on the main pages, and a style test fails the build if a text color drops below AA or a focus outline is removed without a replacement.
- **Demo content:** about 40 upcoming events across 10 categories and 7 cities, which visitors can't edit or delete. The demo account hosts several of them, with sales already on its dashboard. A nightly reset restores the demo and clears visitors' day-old events and orders.

## Stack

- **Backend:** Ruby 3.4, Rails 8.1 (JSON API under `/api`), PostgreSQL, Active Storage
- **Frontend:** React 18, Redux Toolkit, React Router 7 (clean URLs), bundled with esbuild; styles in Sass
- **Tests:** Minitest (models and API), Vitest + Testing Library + axe-core (frontend)
- **CI:** GitHub Actions: RuboCop, Brakeman, bundler-audit, Rails tests, Vitest, production build; a nightly Action resets the live demo
- **Hosting:** Render (free web service + Postgres) from `render.yaml`; uploaded photos in Cloudflare R2

## Run it locally

All you need is [Docker](https://www.docker.com/products/docker-desktop/).

```sh
git clone https://github.com/freddyrendon/EventCube.git
cd EventCube
docker compose up    # first run installs everything and loads sample data; app on http://localhost:3000
```

To start over with fresh sample data (this deletes everything you created): `bin/docker-dev bin/rails db:reset`.

Port 3000 taken? Run `EVENTCUBE_PORT=3001 docker compose up`.

Demo account: **demo@user.com** / **demouser**, or click **Try the demo** in the header.

## Tests

```sh
bin/docker-dev bin/rails test      # backend
bin/docker-dev npm test            # frontend
bin/docker-dev bin/rubocop         # lint
```

## Deploy your own (Render)

Everything is described in [`render.yaml`](render.yaml), so there's no master key or manual setup in the Render dashboard.

1. **Free up the name (optional).** Render URLs come from the service name. If an older `eventcube` service exists in your Render account, delete it first so the new one gets `eventcube.onrender.com`. Otherwise Render adds a suffix.
2. **Create it.** In Render choose **New → Blueprint**, pick this repository, and apply. This creates the free Postgres and the web service, and generates `SECRET_KEY_BASE`. The build (`bin/render-build.sh`) installs, builds, migrates and loads the demo events. The service is live once `/up` returns 200.
3. **Photo storage (optional but recommended).** Free Render disks are wiped on every deploy, so uploaded photos need [Cloudflare R2](https://developers.cloudflare.com/r2/):
   1. Create a bucket.
   2. Create an R2 API token with *Object Read & Write* on that bucket.
   3. In the Render service's **Environment**, set `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY`.

   With `R2_BUCKET` set, uploads go to R2; without it they stay on local disk.
4. **Nightly demo reset (optional).** Copy the database's **External Database URL** from Render. In GitHub, add it as the repository secret `DEMO_DATABASE_URL` (**Settings → Secrets and variables → Actions**). The *Nightly demo reset* workflow then runs `bin/rails demo:reset` every night. Without the secret it skips with a notice. If you set up R2, add the same four `R2_*` values as repository secrets too, so the reset also deletes visitors' old photos. Without them it keeps those photos until a run that has them.

**Free-tier notes:**
- The web service sleeps when idle, so the first visit after a quiet spell takes up to a minute.
- Render's free Postgres expires after a limited time unless upgraded; recreate it from the Blueprint when it does.
- GitHub pauses scheduled workflows in repositories with no activity for 60 days.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): every change goes through an issue and a pull request with green CI.
