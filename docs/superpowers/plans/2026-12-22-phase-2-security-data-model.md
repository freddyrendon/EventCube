# EventCube Phase 2 — Security & Data Model Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nobody can change what isn't theirs, events have real dates/venues/categories, and the site ships with ~40 fresh demo events that can't be vandalized.

**Architecture:** Same Rails API + React/Redux SPA. Authorization lives in controllers (`require_logged_in` + ownership finders scoped to `current_user`). Event times are stored as UTC `starts_at`/`ends_at` plus an IANA `time_zone`; the API takes and returns local wall-clock strings with the zone so the frontend never does zone math except formatting via `Intl`.

**Tech Stack:** Rails 8.1, Minitest, React 18, Redux 4, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md`

## Global Constraints

- Workflow per Phase 1: issue → branch `feat|fix|chore/<N>-slug` → PR (`Closes #N`) → review posted → CI green → merge commit. Commit author `Freddy Rendon <98502642+freddyrendon@users.noreply.github.com>`; commit trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; PR trailer `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Spec security rules: every write endpoint requires login; host is always `current_user`, never a param; ownership checks on update/delete; CSRF protection on (the `skip_before_action` comes out); strong params.
- Spec anti-goals: no stale "2022" dates, nothing a stranger can break, no empty home page.
- Seeded events: `seeded: true`, can't be edited or deleted by anyone; message `"This is a demo event and can't be changed."` (status 403).
- Seed images must be free to use: `https://picsum.photos/seed/<slug>/1200/600` (Unsplash-licensed via Lorem Picsum).
- Data in development/production is disposable; migrations may drop old columns after backfilling what they can.
- Out of scope here (later phases): ticket tables (Phase 4 — Ruling: moved from the roadmap's Phase 2 line, YAGNI until used), Redux Toolkit + React Router upgrade (Phase 3, with the page rewrites), filters UI, redesign.

## Review Focus

1. Logged-out visitor hitting write endpoints gets 401 JSON, never a 500 — Task 1 tests cover create/update/destroy/likes.
2. User A editing/deleting user B's event or like gets 404 (no existence leak) — Task 1 tests.
3. An event starting at 7pm `America/New_York` shows 7pm regardless of the viewer's own zone — Task 3 `formatEventTime` test with a non-matching runtime zone.
4. An email/name containing `</script>` in the logged-in bootstrap doesn't break out of the script tag — Task 1 root page test.
5. The nightly-reset-ready seeds always produce future dates relative to "today" — Task 4 seed test with `travel_to`.

---

### Task 1: Lock down the API

**Files:**
- Modify: `app/controllers/application_controller.rb`, `app/controllers/api/{events,likes,users,categories}_controller.rb`, `config/routes.rb`, `app/models/{user,like}.rb`, `app/views/static_pages/root.html.erb`, `app/views/api/likes/index.json.jbuilder`
- Create: `db/migrate/*_add_unique_index_to_likes.rb`
- Modify frontend: `frontend/components/events/event_show.jsx`, `events_show_container.js`, `create_form_event.jsx`, `edit_form_event.jsx`, `likes_index.jsx`
- Test: `test/integration/api/events_test.rb`, `test/integration/api/likes_test.rb`, `test/integration/api/users_test.rb`, `test/integration/csrf_test.rb`, `test/integration/root_page_test.rb`, `frontend/components/events/event_show.test.jsx`

**Interfaces:**
- Produces: `ApplicationController#require_logged_in` renders `401` with body `["You need to log in first."]`. Event JSON gains `host: { id, first_name }`.
- Routes after: `resources :users, only: [:create]`, `resource :session, only: [:create, :destroy]`, `resources :events, only: [:index, :show, :create, :update, :destroy]`, `resources :likes, only: [:index, :create, :destroy]`, `resources :categories, only: [:index]`. Registrations routes removed.

- [ ] **Step 1: Write failing tests**
  - Events: logged-out `POST /api/events` → 401 `["You need to log in first."]`; logged-in create with `host_id: users(:other).id` → event's `host_id == users(:demo).id`; `users(:other)` `PATCH`/`DELETE` demo's event → 404 and event unchanged; index/show work logged out.
  - Likes: logged-out `POST /api/likes` → 401; create ignores `user_id` param (uses current user); liking the same event twice → 422 `["You already saved this event."]`; other user deleting demo's like → 404; `GET /api/likes` logged in returns only the current user's likes, logged out returns `{}`.
  - Users: `GET /api/users` → 404 (route gone); signup with invalid email `"nope"` → 422 includes `"Email is invalid"`.
  - CSRF: with `ActionController::Base.allow_forgery_protection = true` (restored in `teardown`), `POST /api/session` without a token → 422; with the token from `GET /` meta tag → 200.
  - Root page: user with email `"a</script><script>alert(1)</script>@x.com"` (create directly, bypassing format validation via `update_column`) — response body must not contain `</script><script>alert(1)`.
  - Frontend: `EventShow` renders Edit/Delete only when `currentUser.id === event.host_id`.
- [ ] **Step 2:** Run `bin/rails test` and `npm test` → new tests FAIL.
- [ ] **Step 3: Implement**
  - `ApplicationController`: drop `skip_before_action`; `protect_from_forgery with: :exception`; rescue `ActionController::InvalidAuthenticityToken` → 422 `["Your session expired. Refresh the page and try again."]`; `require_logged_in` as above.
  - `EventsController`: `before_action :require_logged_in, except: [:index, :show]`; create via `current_user.events.new(event_params)`; update/destroy find via `current_user.events.find_by(id:)` → 404 `["Event does not exist"]` when nil; `host_id` removed from permitted params.
  - `LikesController`: login required for all but index; index returns `current_user&.likes || Like.none`; create via `current_user.likes.new(event_id:)`; destroy via `current_user.likes.find_by(id:)` → 404. `Like` validates `event_id` uniqueness scoped to `user_id` with message `"You already saved this event."` (render `full_messages` minus attribute — use `errors.map(&:message)`); migration adds unique index `[user_id, event_id]`.
  - `User` validates email format `URI::MailTo::EMAIL_REGEXP`.
  - `CategoriesController`: only `index`; delete `show/create/update/destroy` actions and jbuilders not used.
  - `root.html.erb`: emit with `json_escape(...)` (`ERB::Util.json_escape`).
  - Event JSON (`_event.json.jbuilder`): add `host` (`id`, `first_name`).
  - Frontend: `events_show_container` maps `currentUser: state.session.currentUser`; `EventShow` shows Edit/Delete only for the host; after delete `history.push("/events")`; create/edit forms stop sending `host_id`; `LikeIndex` stops sending `user_id`; logged-out heart click → `history.push("/login")`.
- [ ] **Step 4:** Run `bin/rails test`, `npm test`, `bin/rubocop` → all pass.
- [ ] **Step 5:** Browser check: logged out you can't see Edit/Delete; a second user can't edit demo's events; deleting your own event returns to `/events`.
- [ ] **Step 6:** Commit, PR, review, merge.

### Task 2: Categories done right

**Files:**
- Create: `app/models/category.rb`, `db/migrate/*_add_slug_and_fk_to_categories.rb`
- Delete: `app/models/categorie.rb`, `app/views/api/categories/{show,_categorie}.json.jbuilder`
- Modify: `app/models/event.rb`, `app/controllers/api/categories_controller.rb`, `app/views/api/categories/index.json.jbuilder`, `app/views/api/events/_event.json.jbuilder`, `test/fixtures/categories.yml`, `db/seeds.rb`
- Create frontend: `frontend/util/category_util.js`, `frontend/components/events/category_select.jsx` (+ test)
- Modify frontend: both event forms

**Interfaces:**
- Produces: `Category(id, title, slug)`; `Event belongs_to :category`; `GET /api/categories` → array `[{id, title, slug}]` ordered by title. Event JSON gains `category: { id, title, slug }`.
- `<CategorySelect value onChange />` fetches categories once and renders `<select>` with a `"Choose a category"` placeholder option (value `""`).
- Canonical categories (seeds and form): Music, Nightlife, Performing & Visual Arts, Food & Drink, Sports & Fitness, Business, Health, Hobbies, Travel & Outdoor, Community — slugs are `parameterize`d titles.

- [ ] **Step 1: Failing tests:** `CategoryTest` slug generated from title and unique; `Event` invalid without existing category; `GET /api/categories` returns array sorted by title with slug; event JSON contains `category.title`; Vitest: `CategorySelect` renders fetched options and placeholder (mock `apiFetch`).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement** rename model (table stays `categories`), migration adds `slug` (unique, not null, backfilled) and FK `events.category_id → categories.id` (delete orphaned events first), forms use `<CategorySelect>` (removes hard-coded ids 3–10 and the "default shows Music but sends empty" bug).
- [ ] **Step 4:** Tests + rubocop pass. **Step 5:** commit, PR, review, merge.

### Task 3: Real dates, times and venues

**Files:**
- Create: `db/migrate/*_add_schedule_and_venue_to_events.rb`, `frontend/util/event_time.js` (+ `event_time.test.js`)
- Modify: `app/models/event.rb`, `app/controllers/api/events_controller.rb`, `app/views/api/events/_event.json.jbuilder`, `test/fixtures/events.yml`, event forms, `event_index.jsx`, `event_show.jsx`, `db/seeds.rb`

**Interfaces:**
- Columns: `starts_at` / `ends_at` (`datetime`, not null), `time_zone` (string, not null, default `"America/New_York"`), `venue_name` (string, not null), `address` (string), `city` (string, not null, indexed). Dropped: `event_start_date`, `event_start_time`, `location` (backfill `venue_name`/`city` from `location`, `starts_at` from old strings when parseable else 30 days from now 19:00, `ends_at = starts_at + 3h`).
- Params in/out: `starts_at_local` / `ends_at_local` as `"YYYY-MM-DDTHH:MM"` interpreted in `time_zone`. Model: `Event#starts_at_local=(str)` / `#ends_at_local=` set the UTC column via `ActiveSupport::TimeZone[time_zone].parse(str)` (apply after `time_zone` is assigned — implement as a `before_validation` that converts stored `@starts_at_local`). Validations: `time_zone` in `ActiveSupport::TimeZone::MAPPING.values`, `ends_at > starts_at`.
- JSON: `starts_at`, `ends_at` (ISO 8601 UTC), `time_zone`, `starts_at_local`, `ends_at_local`, `venue_name`, `address`, `city`.
- `frontend/util/event_time.js`: `formatEventDate(isoString, timeZone) -> "Sat, Jan 16"`; `formatEventTime(isoString, timeZone) -> "7:00 PM EST"`; `formatEventRange(startIso, endIso, timeZone) -> "Sat, Jan 16 · 7:00 – 10:00 PM EST"` (multi-day: `"Sat, Jan 16, 7:00 PM – Sun, Jan 17, 2:00 AM EST"`). All via `Intl.DateTimeFormat("en-US", { timeZone })`.
- Forms: `datetime-local` inputs for start/end, time zone `<select>` (US zones + `Europe/London`, default from `Intl.DateTimeFormat().resolvedOptions().timeZone` when in list else `America/New_York`), venue name, address, city.

- [ ] **Step 1: Failing tests:** Event model — `starts_at_local="2027-01-16T19:00"` with `America/New_York` stores `2027-01-17 00:00 UTC`; `ends_at` before `starts_at` invalid with `"Ends at must be after the start"`; unknown zone invalid. API create with the new params → 200 and JSON `starts_at_local == "2027-01-16T19:00"`. Vitest: `formatEventRange` for same-day and multi-day; `formatEventTime` returns `"7:00 PM EST"` with `process.env.TZ="Asia/Tokyo"` set in the test file.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement migration/model/controller/JSON, then forms and display (index card: date line + `venue_name · city`; show page: range + venue/address/city). Search keeps matching title, add `city` and `venue_name`.
- [ ] **Step 4:** Tests + rubocop pass; browser: create an event in Chicago time, card shows the Chicago time.
- [ ] **Step 5:** commit, PR, review, merge.

### Task 4: Fresh demo content that can't be vandalized

**Files:**
- Create: `db/migrate/*_add_seeded_and_image_url_to_events.rb`, `db/seeds/events.rb` (data: ~40 events), `lib/tasks/demo.rake`
- Modify: `app/models/event.rb`, `app/controllers/api/events_controller.rb`, `_event.json.jbuilder`, `db/seeds.rb`, `frontend/components/events/event_show.jsx`
- Test: `test/integration/api/events_test.rb`, `test/models/event_test.rb`, `test/lib/demo_seed_test.rb`

**Interfaces:**
- `events.seeded` boolean default false not null; `events.image_url` string. JSON `photoUrl` = uploaded photo URL, else `image_url`, else null; JSON gains `seeded`.
- `DemoSeed.run!(today: Date.current)` in `db/seeds/events.rb` (module loaded by seeds and the rake task): wipes `seeded` events, creates demo + 3 host users if missing (demo `demo@user.com` / `demouser`), creates ~40 events from a data array with `day_offset` (1..60) and local start/end times relative to `today`, across cities New York, Brooklyn, Chicago, Los Angeles, Austin, Miami, Seattle and all 10 categories; each with `image_url` picsum seed URL; `seeded: true`. Demo user hosts ≥4 of them.
- `bin/rails demo:reset` = delete non-seeded events/likes older than 24h + `DemoSeed.run!` (used by Phase 7's nightly Action).
- Update/destroy of a seeded event → 403 `["This is a demo event and can't be changed."]` (checked after ownership lookup). Show page hides Edit/Delete for seeded events and shows "Demo event" note to its host.

- [ ] **Step 1: Failing tests:** demo's seeded event PATCH/DELETE → 403 with message; `DemoSeed.run!` under `travel_to Date.new(2027, 6, 1)` creates ≥40 events all with `starts_at > Time.current`, every category used, ≥5 cities, running twice doesn't duplicate; `photoUrl` falls back to `image_url`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. Event descriptions are original, 2–3 sentences each, no real brand/venue names.
- [ ] **Step 4:** `bin/rails db:reset` exits 0; tests + rubocop pass; browser: events page shows 40 future events with images.
- [ ] **Step 5:** commit, PR, review, merge.
