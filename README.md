# EventCube

EventCube is an event discovery and ticketing app inspired by Eventbrite. Browse events by category, date and city, save the ones you like, get tickets, and run your own events from an organizer dashboard.

## What works today

- **Browse without an account:** search, and filter by category, date (today, tomorrow, this weekend, next 7 days, this month, in your time zone) and city. Filters live in the URL, so `/events?category=music&date=weekend` can be shared.
- **Event pages** with the time in the event's own time zone, venue and map link, host and category.
- **Save events** (the heart) and see them on **Saved**. Saving, buying and creating ask you to log in and bring you back afterwards.
- **Tickets:** events offer one or more ticket types (free or paid, each with its own quantity and optional sales end). Checkout is a demo, so no card is charged and no money moves. Orders get a code like `EC-7K2Q9M` and show on **My Tickets**, split into upcoming and past, where you can cancel before the event starts.
- **No overselling:** checkout locks the ticket rows it sells from (`SELECT … FOR UPDATE`, in id order so orders can't deadlock) and rechecks what's left inside the transaction. A test races two buyers for the last seat and expects exactly one to get it.
- **Organizer dashboard:** **Organize** lists your upcoming and past events with tickets sold against capacity and demo revenue. Each event has its own page with sales by ticket type and the attendee list (names and order codes only).
- **Your own events:** create and edit them with ticket types and a photo (JPEG, PNG, WebP or GIF up to 5 MB, checked against the file's real content).
- **Demo content:** about 40 upcoming events across 10 categories and 7 cities, which visitors can't edit or delete. The demo account hosts several of them, with sales already on its dashboard. A nightly reset restores the demo and clears visitors' day-old events and orders.

## Stack

- **Backend:** Ruby 3.4, Rails 8.1 (JSON API under `/api`), PostgreSQL, Active Storage
- **Frontend:** React 18, Redux Toolkit, React Router 7 (clean URLs), bundled with esbuild; styles in Sass
- **Tests:** Minitest (models and API), Vitest + Testing Library (frontend)
- **CI:** GitHub Actions: RuboCop, Brakeman, bundler-audit, Rails tests, Vitest, production build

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

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): every change goes through an issue and a pull request with green CI.
