# EventCube Phase 1 — Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Get the existing EventCube app running unchanged in behavior on a modern stack (Ruby 3.4, Rails 8.1, React 18, esbuild), locally via Docker and in CI, with the GitHub issue/PR workflow in place.

**Architecture:** Keep the Rails API + one HTML root page + React/Redux SPA shape. Rails config is regenerated from a fresh Rails 8.1 skeleton and the existing `app/`, `db/`, `frontend/` code is ported in (data is disposable, so no step-by-step 5.2→6→7→8 upgrade). Sprockets → Propshaft; webpack → esbuild via jsbundling-rails; SCSS via dartsass-rails; jQuery `$.ajax` → one `fetch` wrapper.

**Tech Stack:** Ruby 3.4.13, Rails 8.1.x (latest patch), PostgreSQL 17 (Docker), Node 26, React 18, Redux 4 (RTK comes in Phase 2), React Router 5 (v6+ comes in Phase 3), Minitest, Vitest + Testing Library, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md`

## Roadmap (one plan per phase, written when the phase starts)

Paced ~one phase every 1–2 days over ~2 weeks (spec: Freddy's answers).

1. Foundation — **this plan**
2. Security & data model (auth/ownership/CSRF, `Category`, real datetimes, ticket tables, seeded flag, seeds, Redux Toolkit)
3. Public browsing (React Router current major, logged-out pages, filters/search, event page)
4. Ticketing (ticket types in form, checkout, My Tickets, cancel)
5. Organizer dashboard
6. Design & polish (original visual identity, responsive, states, a11y, remove Eventbrite assets)
7. Ship (Render Blueprint, R2, nightly reset Action, README with screenshots)

## Global Constraints

- Every change lands via issue → branch (`feat|fix|chore/<issue#>-slug`) → PR with `Closes #N` → review posted on the PR → CI green → merge. No direct pushes to `main` after Task 1's PR.
- Commits authored as `Freddy Rendon <98502642+freddyrendon@users.noreply.github.com>` (already set in repo-local git config).
- PR descriptions end with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`; commit messages end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- No empty/padding issues or PRs; each is real reviewable work.
- No backdated commits.
- Phase 1 must not change user-visible behavior (except the page no longer needing CDN jQuery); feature work starts in Phase 2.
- Development/test Active Storage uses local disk (`:local` / `:test`); production storage is decided in Phase 7.

## Review Focus

1. Logged-in page reload: `window.currentUser` bootstrap must still preload the session (root.html.erb) — covered by Task 3 request test.
2. Photo upload on event create still works with the `fetch` wrapper (multipart: do NOT set Content-Type manually) — covered by Task 4 Vitest test + manual check.
3. Fresh clone + `docker compose up` works with no `master.key` present — covered by Task 2 verification from a clean clone.
4. CSRF token header is sent on non-GET requests by the wrapper (CSRF re-enabled in Phase 2, so it must already be sent) — Task 4 test.
5. Seeds run on an empty DB without referencing missing categories — Task 3 seed check (`bin/rails db:seed` exits 0).

---

### Task 1: Repo workflow setup (issue #1-equivalent, first PR)

**Files:**
- Create: `.github/pull_request_template.md`, `.github/ISSUE_TEMPLATE/feature.md`, `.github/ISSUE_TEMPLATE/bug.md`, `CONTRIBUTING.md`
- Include: `docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md`, this plan (already committed on branch `chore/revamp-design`)

- [ ] **Step 1:** Create labels with `gh label create`: `type:feature`, `type:bug`, `type:chore`, `type:docs`, `area:backend`, `area:frontend`, `area:infra`, `area:design`, `priority:high`, `priority:normal`.
- [ ] **Step 2:** Create milestones `Phase 1 – Foundation` … `Phase 7 – Ship` (names per Roadmap) via `gh api repos/freddyrendon/EventCube/milestones -f title=...`.
- [ ] **Step 3:** Open issues for every Phase 1 task (Tasks 1–5) in milestone Phase 1, each with a short "why / what / done when" body and labels. Record the issue numbers; replace `<N>` in branch names below.
- [ ] **Step 4:** Write the PR template: sections `What`, `Why`, `How to test`, `Screenshots` (UI only), `Closes #`. Issue templates mirror "why / what / done when". CONTRIBUTING.md: branch naming, PR flow, run commands (filled in by Task 2).
- [ ] **Step 5:** Rename branch to `chore/<N>-workflow-setup`, commit, push, open PR (`Closes #<N>`), post review, merge with a merge commit. Expected: `main` contains `.github/` and `docs/`.

### Task 2: Ruby 3.4 / Rails 8.1 upgrade + Docker dev environment

**Files:**
- Replace: `Gemfile`, `Gemfile.lock`, `.ruby-version` (`3.4.13`), `config/**` (from fresh skeleton), `bin/*`, `config.ru`, `Rakefile`
- Create: `Dockerfile.dev`, `docker-compose.yml`, `bin/docker-dev` (convenience: `docker compose run --rm web "$@"`), `.node-version` (`26`)
- Modify: `app/models/*.rb`, `app/controllers/**`, `app/views/layouts/application.html.erb`, `config/storage.yml`, `.gitignore`
- Delete: `app/assets/javascripts/*` (cable.js, application.js, static_pages.coffee, bundle LICENSE), `webpack.config.js`, `config/credentials.yml.enc` (regenerated), `test/application_system_test_case.rb`

**Interfaces:**
- Produces: `docker compose up` serves the app at http://localhost:3000; `bin/docker-dev bin/rails test` runs tests; DB env vars `DATABASE_URL=postgres://postgres:postgres@db:5432` (compose) / Postgres service in CI.

- [ ] **Step 1:** In a scratch dir, `docker run --rm -v $PWD:/w -w /w ruby:3.4.13 bash -c "gem install rails -v '~> 8.1' && rails new eventcube --database=postgresql --javascript=esbuild --css=sass --skip-hotwire --skip-jbuilder=false --skip-action-mailbox --skip-action-text --skip-action-cable --skip-kamal --skip-thruster --skip-solid --skip-system-test --skip-docker"`. Copy its `config/`, `bin/`, `Gemfile`, `config.ru`, `Rakefile`, `Procfile.dev`, `app/assets/config` replacement, `.gitignore` entries over the repo, then re-apply app-specific config: `config/routes.rb` (keep existing routes), `config/application.rb` module name `EventCube`.
- [ ] **Step 2:** Gemfile adds back: `bcrypt`, `jbuilder`, `annotaterb` (dev; replaces `annotate`), `faker` (dev/test), `aws-sdk-s3` (require: false; used in Phase 7), `image_processing`. Drop: `jquery-rails`, `coffee-rails`, `uglifier`, `sass-rails`, `chromedriver-helper`, `better_errors`, `binding_of_caller`, `pry-rails`, `spring*`.
- [ ] **Step 3:** `config/storage.yml`: keep `test` and `local` Disk services only; `development.rb` uses `:local`. Production keeps `:local` until Phase 7 (comment says so). Delete old `credentials.yml.enc`; run `bin/rails credentials:edit` in the container to create new `credentials.yml.enc` + gitignored `master.key`.
- [ ] **Step 4:** `Dockerfile.dev`: `FROM ruby:3.4.13`, install Node 26 (NodeSource or official binary tarball) and `postgresql-client`, `WORKDIR /app`, bundle to a named volume. `docker-compose.yml`: `db` = `postgres:17` with healthcheck and named volume; `web` runs `bin/dev` (Procfile.dev: rails server `-b 0.0.0.0`, `js: npm run build -- --watch`, `css: bin/rails dartsass:watch`), ports `3000:3000`, depends on db healthy.
- [ ] **Step 5:** Port model/controller code compatible with Rails 8: `belongs_to` is required by default — `Event belongs_to :user` is fine (host_id validated); keep `Categorie` as-is (renamed in Phase 2). Layout: replace sprockets tags with `stylesheet_link_tag "application"` and `javascript_include_tag "application", defer: true`; drop the font-awesome 4 / tiny-slider CDN tags only if grep shows no usage (`grep -rn "fa fa-\|tns(" frontend`), otherwise keep them.
- [ ] **Step 6:** Move SCSS into `app/assets/stylesheets/application.scss` that `@use`s each existing partial (reset first). Images stay in `app/assets/images` (Propshaft serves them; fix any `image-url()`/`asset_path` usage to Propshaft form).
- [ ] **Step 7: Verify:** from a fresh clone at the branch (`git clone ~/EventCube /tmp/x && cd /tmp/x`), `docker compose up --build` then `docker compose run --rm web bin/rails db:prepare db:seed`. Expected: http://localhost:3000 renders the home page, no errors in the server log.
- [ ] **Step 8:** Commit in logical chunks (skeleton, gems, docker, assets), push `chore/<N>-rails-8-upgrade`, PR, review, CI (from Task 5 if merged; otherwise local run noted in PR), merge.

### Task 3: Backend test baseline

**Files:**
- Delete: `test/models/*_test.rb` stubs, `test/fixtures/*.yml` stubs
- Create: `test/fixtures/{users,categories,events,likes}.yml`, `test/integration/api/sessions_test.rb`, `test/integration/api/events_test.rb`, `test/integration/root_page_test.rb`, `test/models/user_test.rb`
- Modify: `db/seed.rb` → `db/seeds.rb` (Rails' expected name; seeds create the categories they reference)

**Interfaces:**
- Produces: fixtures `users(:demo)` (password `demouser`), `users(:other)`, `events(:concert)` hosted by demo; helper `sign_in_as(user, password: "demouser")` in `test/test_helper.rb` that POSTs `/api/session`.

These pin current behavior; Phase 2 changes several of them on purpose.

- [ ] **Step 1: Write tests**
  - `UserTest#test_find_by_credentials`: returns user for right password, `nil` for wrong password and unknown email.
  - `UserTest#test_password_min_length`: `User.new(..., password: "12345")` invalid.
  - `SessionsTest#test_login_success`: POST `/api/session` `{user:{email:"demo@user.com",password:"demouser"}}` → 200, JSON `email == "demo@user.com"`.
  - `SessionsTest#test_login_failure`: wrong password → 401, body `["Invalid email/password combination"]`.
  - `EventsTest#test_index`: GET `/api/events` → 200, response includes `events(:concert).id`.
  - `EventsTest#test_show_missing`: GET `/api/events/0` → 404, body `["Event does not exist"]`.
  - `RootPageTest#test_bootstraps_current_user`: after `sign_in_as(users(:demo))`, GET `/` body contains `window.currentUser` and `demo@user.com`; logged out it doesn't.
- [ ] **Step 2:** Run `bin/docker-dev bin/rails test`. Expected: all pass (behavior already exists; fix fixtures until green, not app code). If one fails because of a real port bug, fix the app code in this task.
- [ ] **Step 3:** Rename seeds; make them create categories first and use their ids. Run `bin/docker-dev bin/rails db:reset`. Expected: exit 0.
- [ ] **Step 4:** Commit, push `chore/<N>-backend-tests`, PR, review, merge.

### Task 4: Frontend upgrade (esbuild, React 18 root, fetch wrapper, Vitest)

**Files:**
- Modify: `package.json`, `frontend/eventcube.jsx`, `frontend/util/{event_util,like_util,session}.js`
- Create: `frontend/util/api.js`, `frontend/util/api.test.js`, `vitest.config.js`

**Interfaces:**
- Produces: `apiFetch(path: string, { method = "GET", body } = {}) -> Promise<any>` in `frontend/util/api.js`. Sends `Accept: application/json`, `X-CSRF-Token` from `<meta name="csrf-token">` on non-GET, `credentials: "same-origin"`; JSON-encodes plain-object bodies with `Content-Type: application/json`; passes `FormData` through untouched (no Content-Type). Resolves parsed JSON (or `null` on 204); on non-2xx rejects with an object `{ status, responseJSON }` so existing `.fail`/error reducers that read `err.responseJSON` keep working (callers switch `.then(success, err => ... err.responseJSON)`).
- Consumed by: every util in `frontend/util/*`, and all later phases.

- [ ] **Step 1: Write failing tests** in `frontend/util/api.test.js` (mock `global.fetch`):
  - `sends CSRF token on POST` → header `X-CSRF-Token` equals meta content.
  - `does not set Content-Type for FormData`.
  - `JSON-encodes plain object body` → `Content-Type: application/json`, body is the JSON string.
  - `rejects with {status, responseJSON} on 422` → `responseJSON` equals the error array.
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Implement `apiFetch`; rewrite utils to use it (same exported names/signatures). `package.json` scripts: `"build": "esbuild frontend/eventcube.jsx --bundle --sourcemap --format=esm --outdir=app/assets/builds --public-path=/assets --loader:.js=jsx"`, `"test": "vitest run"`. Remove deps: webpack*, babel*, `logger`, `font-awesome`, `react-fontawesome` (v1). Remove `engines` pins. Drop the `window.login/...` debug globals.
- [ ] **Step 4:** `eventcube.jsx` uses `createRoot` from `react-dom/client`.
- [ ] **Step 5:** `npm test` → PASS. `npm run build` → exit 0, `app/assets/builds/eventcube.js` exists (gitignored; rename to `application.js` entry or adjust layout tag — whichever matches Task 2's layout).
- [ ] **Step 6: Manual check in browser** (Docker app running): sign up, log out, demo login, create event with photo, edit it, like/unlike, search, delete. Expected: all work as before; no console errors.
- [ ] **Step 7:** Commit, push `chore/<N>-frontend-upgrade`, PR (screenshots), review, merge.

### Task 5: CI on GitHub Actions + README skeleton

**Files:**
- Create: `.github/workflows/ci.yml`, `.github/dependabot.yml`
- Replace: `README.md`
- Modify: `CONTRIBUTING.md` (run commands)

- [ ] **Step 1:** `ci.yml` on `pull_request` and `push` to `main`: job `backend` (ubuntu-latest, `postgres:17` service, `ruby/setup-ruby` with `bundler-cache: true` reading `.ruby-version`, `actions/setup-node` reading `.node-version`, `npm ci`, `npm run build`, `bin/rails dartsass:build`, `bin/rails db:prepare`, `bin/rails test`, `bin/rubocop` if the skeleton included rubocop-rails-omakase); job `frontend` (`npm ci`, `npm test`). Secrets: none needed (`RAILS_MASTER_KEY` not required for test env — confirm no credential reads in test).
- [ ] **Step 2:** `dependabot.yml`: bundler, npm, github-actions, weekly, grouped minor/patch.
- [ ] **Step 3:** README: one-paragraph pitch, "Revamp in progress" note with link to milestones, stack, run locally (`docker compose up`, seed, demo login `demo@user.com` / `demouser`), run tests. Screenshots/live link come in Phase 7.
- [ ] **Step 4:** Push `chore/<N>-ci`, open PR. Expected: both CI jobs green on the PR. Review, merge. Then enable branch protection on `main` requiring the `backend` and `frontend` checks (0 required approvals — Freddy can't approve his own PRs).
