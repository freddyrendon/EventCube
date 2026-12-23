# EventCube

EventCube is an event discovery and ticketing app inspired by Eventbrite. Browse events by category, date and city, save the ones you like, get tickets, and run your own events from an organizer dashboard.

> **Revamp in progress.** The app is being rebuilt in phases: modern stack, public browsing, ticketing, an organizer dashboard, a redesign and a live deploy. Follow along in the [milestones](https://github.com/freddyrendon/EventCube/milestones) and [pull requests](https://github.com/freddyrendon/EventCube/pulls?q=is%3Apr).

## Stack

- **Backend:** Ruby 3.4, Rails 8.1 (JSON API under `/api`), PostgreSQL, Active Storage
- **Frontend:** React 18, Redux, React Router, bundled with esbuild; styles in Sass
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

Demo account: **demo@user.com** / **demouser** (or click **Demo User** on the login page).

## Tests

```sh
bin/docker-dev bin/rails test      # backend
bin/docker-dev npm test            # frontend
bin/docker-dev bin/rubocop         # lint
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): every change goes through an issue and a pull request with green CI.
