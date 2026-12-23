# Contributing to EventCube

## Flow

1. Every piece of work starts as a GitHub issue (labels for type/area, milestone for the phase).
2. Branch from `main`: `feat/<issue#>-short-name`, `fix/<issue#>-short-name` or `chore/<issue#>-short-name`.
3. Small, focused commits.
4. Open a pull request using the template, with `Closes #<issue#>` and screenshots for UI changes.
5. CI must be green and review comments addressed before merging.
6. Nothing is pushed straight to `main`.

## Running locally

```sh
docker compose up                   # app on http://localhost:3000 (EVENTCUBE_PORT to change)
bin/docker-dev bin/rails db:reset   # wipe and reload sample data
bin/docker-dev bin/rails test       # backend tests
bin/docker-dev npm test             # frontend tests
bin/docker-dev bin/rubocop          # lint
```

CI runs the same checks on every pull request; `main` only accepts PRs with green checks.
