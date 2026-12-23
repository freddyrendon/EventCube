# Phase 3 — Public Browsing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Anyone can browse, search and filter upcoming events and open an event page without logging in; login is asked for only when saving, creating or editing.

**Architecture:** The events API gains server-side filters and pagination. The frontend moves to Redux Toolkit and React Router 7 with real URLs (`/events/12`, not `/#/events/12`). Rails serves the app for any non-API HTML path. Filter state lives in the URL query string, so every filtered view is shareable.

**Tech Stack:** Rails 8.1, Minitest; React 18, @reduxjs/toolkit 2, react-redux 9, react-router-dom 7, Vitest + Testing Library.

**Spec:** docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md (§ Public browsing, roadmap item 3)

## Global Constraints

- Owner decision (2026-12-22): browsing, filters, search and event pages are public. Saving (hearts), My Tickets, creating/editing events require login.
- Every change: issue → branch → PR → posted review → green CI (lint, backend, frontend) → merge commit.
- Test first for every behavior change.
- No visual redesign beyond what a task needs (Phase 6 owns design); new UI uses existing colors (`#d1410c` accent, `#6f7287` muted text).
- Times are always shown in the event's own zone (`frontend/util/event_time.js`).

## Review Focus

1. Changing any filter while on page 3 must go back to page 1, or the user sees an empty page.
2. "Today" / "This weekend" are computed in the viewer's zone (`tz` param); on a Sunday, "this weekend" means today, not next Saturday.
3. Reloading a deep link (`/events/5`, `/events?category=music`) serves the app; unknown `/api/...` paths stay JSON 404; old `/#/events/5` links still land on the event.
4. The post-login redirect only follows in-app paths (`from` must start with `/` and not `//`), and a logged-in user visiting `/login` goes home.
5. Search text with `%`, `_` or quotes matches literally.

---

### Task 1: Redux Toolkit store and saved events loaded once (issue #37)

**Files:**
- Modify: `package.json` (add `@reduxjs/toolkit@^2`, `react-redux@^9`; remove `redux`, `redux-thunk`)
- Modify: `frontend/store/store.js`
- Create: `frontend/components/likes/save_button.jsx` (replaces `likes_index.jsx` + `likes_container.js`)
- Modify: `frontend/actions/session.js` (login/signup also fetch likes; logout clears them)
- Modify: `frontend/eventcube.jsx` (fetch likes at start when logged in)
- Test: `frontend/store/store.test.js`, `frontend/components/likes/save_button.test.jsx`

**Interfaces:**
- Produces: `configureStore(preloadedState) -> store` (same signature); `<SaveButton eventId={number} />` reads `state.entities.likes` and `state.session.currentUser`, calls `onLoginRequired()` prop when logged out (Task 2 passes a navigate).

- [ ] Step 1: tests — store builds with existing reducers and preloaded session; `SaveButton` shows a filled heart when a like for `(eventId, currentUser.id)` is in the store, dispatches `createLike({event_id})` / `deleteLike(id)` on click, never calls `fetchLikes` itself, and calls `onLoginRequired` when logged out.
- [ ] Step 2: run, expect FAIL (module not found).
- [ ] Step 3: implement with RTK `configureStore` (thunk built in, `redux-logger` only outside production), `SaveButton` as a function component using `useSelector`/`useDispatch`, `aria-pressed` and `aria-label="Save event"`/`"Unsave event"`.
- [ ] Step 4: all vitest + build pass; commit `feat: Redux Toolkit store, saved events loaded once per visit`.

### Task 2: React Router 7, clean URLs, public pages (issue #38)

**Files:**
- Modify: `package.json` (`react-router-dom@^7`)
- Modify: `config/routes.rb` (HTML fallback), `test/integration/spa_fallback_test.rb`
- Modify: `frontend/components/root.jsx` (BrowserRouter), `frontend/components/app.jsx` (Routes)
- Rewrite: `frontend/util/route_util.jsx` → `RequireAuth`, `GuestOnly`, `safeRedirectPath(from)`
- Modify: every component using `withRouter`, `props.history`, `props.match`, `window.location.href = "/#/..."`
- Modify: `frontend/eventcube.jsx` (rewrite legacy `#/path` to `/path` before render)
- Modify: nav bar: "Try the demo" button when logged out (logs in as demo user)
- Test: `frontend/util/route_util.test.jsx`, `frontend/components/app.test.jsx`

**Routes:** `/`, `/events`, `/events/:eventId` public; `/events/new`, `/events/:eventId/edit`, `/saved` behind `RequireAuth`; `/login`, `/signup` behind `GuestOnly`.

**Interfaces:**
- Produces: `safeRedirectPath(from: string|undefined) -> string` (returns `from` if it starts with `/` and not `//`, else `"/"`); `RequireAuth` redirects to `/login` with `state.from = location.pathname + location.search`; login success navigates to `safeRedirectPath(state.from)`.

- [ ] Step 1: Rails test — `GET /events/5` and `/saved` (HTML) render the app shell; `GET /api/nope` is not served the shell (404); `/rails/active_storage/...` untouched.
- [ ] Step 2: fail; add `get "*path", to: "static_pages#root", constraints: ->(req) { req.format.html? && !req.path.start_with?("/api", "/rails") }`; pass.
- [ ] Step 3: frontend tests — logged out: `/events` and `/events/5` render (no redirect); `/events/new` redirects to `/login`; after login lands back on `/events/new`; `safeRedirectPath("//evil.com") === "/"`; logged-in `/login` → `/`.
- [ ] Step 4: fail; implement; all vitest + rails + build pass; browser check of legacy hash link, reload on deep link, demo button; commit.

### Task 3: Events API filters, search and pagination (issue #39)

**Files:**
- Create: `app/models/event_search.rb` (PORO)
- Modify: `app/controllers/api/events_controller.rb#index`, `app/views/api/events/index.json.jbuilder`
- Test: `test/models/event_search_test.rb`, `test/integration/api/events_test.rb`

**Interfaces:**
- Produces: `GET /api/events?q=&category=<slug>&city=&date=today|tomorrow|weekend|week|month&tz=<IANA>&page=` →
  `{ "events": [<event>...], "page": 1, "total_pages": 4, "total_count": 42, "cities": ["Austin", ...] }`
  Events ordered by `starts_at`; only events with `ends_at >= now`; 12 per page; `cities` = distinct cities of all upcoming events (ignores filters), sorted.
- `EventSearch.new(params, now: Time.current).results -> relation`, `#page`, `#total_pages`.

- [ ] Step 1: tests (travel_to a Wednesday): past events excluded; each param narrows alone and combined; `q` matches title/venue/city case-insensitively and `"100%"` matches literally (`sanitize_sql_like`); `date=weekend` on Sunday covers only Sunday, on Wednesday covers Sat–Sun; `tz` changes the day boundary; invalid `tz`/`date`/`page` fall back to defaults (no 500); page 2 has the next 12; unknown category → empty list.
- [ ] Step 2: fail; implement; pass; rubocop clean.
- [ ] Step 3: frontend `fetchEvents(params)` util sends the query string; reducers accept the new shape (events merged by id; `browse` slice in Task 4). Commit.

### Task 4: Browse page with filters (issue #40)

**Files:**
- Create: `frontend/reducers/browse_slice.js` (`{ ids, page, totalPages, totalCount, cities, status }`)
- Create: `frontend/components/events/event_card.jsx`, `frontend/components/events/filter_bar.jsx`, rewrite `event_index.jsx` as `BrowsePage`
- Modify: nav search submits to `/events?q=`; home category tiles link to `/events?category=<slug>`, city select to `/events?city=`, fake tabs replaced with All/Today/This weekend links; home "Editor's picks" shows the first page of upcoming events via `EventCard`
- Test: `frontend/components/events/browse_page.test.jsx`, `frontend/reducers/browse_slice.test.js`

**Interfaces:**
- Consumes: Task 3 API; `SaveButton` (Task 1).
- Produces: `<EventCard event />` (image, date/time in event zone, title, venue · city, category, SaveButton).

- [ ] Step 1: tests — URL `?category=music&page=2` fetches with those params plus the browser `tz`; choosing a filter updates the URL and drops `page`; "Clear filters" empties the query; empty result shows "No events match these filters" with a clear button; pagination buttons hidden on one page.
- [ ] Step 2: fail; implement; pass; browser check filters + reload keeps them; commit.

### Task 5: Event page for visitors (issue #41)

**Files:**
- Modify: `frontend/components/events/event_show.jsx`, `events_show_container.js`, `event_show.scss`
- Test: `frontend/components/events/event_show.test.jsx`

- [ ] Step 1: tests — a 404 from `fetchEvent` shows "We couldn't find that event" with a link to `/events`; a failed delete shows the server message and stays; logged-out visitor sees title, date range, venue/address/city with a "View map" link (`https://www.google.com/maps/search/?api=1&query=<encoded venue, address, city>`), host first name, category chip linking to `/events?category=<slug>`, and a Save button; no Edit/Delete.
- [ ] Step 2: fail; implement; pass; browser check logged out; commit.

## Phase close

- Final whole-branch review (fresh reviewer, most capable model) against Review Focus; fix Critical/Important test-first.
- Update README (public browsing, URLs) and project memory.
