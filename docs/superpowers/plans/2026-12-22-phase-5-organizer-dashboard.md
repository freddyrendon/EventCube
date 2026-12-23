# Phase 5 — Organizer Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Hosts get a dashboard of their events with tickets sold, capacity and demo revenue, a per-event page with sales by ticket type and the attendee list, and safe photo uploads.

**Architecture:** A read-only `Api::Organizer::EventsController` (index + show with attendees) scoped to `current_user.events`, with stats computed in SQL by an `EventStats` query object. Frontend pages `/organizer` and `/organizer/events/:id` behind `RequireAuth`. Photo uploads validated on the model. A central 401 handler in `apiFetch` expires the browser session for any API call.

**Tech Stack:** Rails 8.1 + Minitest; React 18, Redux Toolkit, React Router 7, Vitest.

**Spec:** docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md (§ Organizer dashboard, Keeping the demo intact)

## Global Constraints

- Only the host sees an event's stats and attendees; anyone else gets the same 404 as a missing event.
- Attendee list shows buyer **name**, tickets and order code — never email. (Ruling: the demo account is shared publicly and hosts the seeded events; visitors' emails must not leak to every visitor.)
- Revenue is labelled "demo revenue" — no money moves.
- Photo uploads: JPEG, PNG, WebP or GIF, at most 5 MB (spec).
- Workflow as before.

## Review Focus

1. User A requesting `/api/organizer/events/:id` for B's event: 404, no data.
2. Cancelled orders must not count toward sold, revenue or the attendee list.
3. An event with no ticket types or no sales: zeros, not errors or NaN in the UI.
4. A 6 MB image or a PDF renamed `.jpg`: refused with a clear message; the event isn't saved half-way.
5. A 401 from any API call (session ended elsewhere) leaves the user on the login page, not in a broken half-logged-in state.

---

### Task 1: Organizer API with stats and attendees

**Files:** `app/models/event_stats.rb`, `app/controllers/api/organizer/events_controller.rb`, views `app/views/api/organizer/events/{index,show}.json.jbuilder`, routes `namespace :organizer { resources :events, only: [:index, :show] }` inside `api`, tests `test/integration/api/organizer_events_test.rb`.

**Produces:** `GET /api/organizer/events` → `{ upcoming: [row], past: [row], totals: { events, tickets_sold, revenue_cents } }`, row = `{ id, event_title, starts_at, ends_at, time_zone, city, seeded, photoUrl, tickets_sold, capacity, revenue_cents, orders_count }`. `GET /api/organizer/events/:id` → row + `ticket_types: [{ id, name, price_cents, quantity, sold, revenue_cents }]` + `attendees: [{ order_code, name, tickets, created_at }]` (active orders, newest first; name = "First L.").

- [ ] Tests: login required; only own events listed; others' event 404; numbers exclude cancelled orders; zero-sales event shows zeros; query count flat in number of events.
- [ ] Implement; commit.

### Task 2: Safe photo uploads

**Files:** `app/models/event.rb` (validate content type by sniffed blob content type and byte size), tests `test/models/event_photo_test.rb`, `test/integration/api/events_test.rb`; frontend create/edit forms show the 5 MB / type hint and refuse obviously bad files before upload.

- [ ] Tests: PNG under 5 MB accepted; 6 MB image refused "Photo must be 5 MB or smaller"; PDF named `.jpg` refused "Photo must be a JPEG, PNG, WebP or GIF image"; refused upload leaves no attachment and returns 422.
- [ ] Implement; commit.

### Task 3: Organizer dashboard page

**Files:** `frontend/util/organizer_util.js`, `frontend/components/organizer/dashboard.jsx`, route `/organizer`, header link "Organize", tests.

- [ ] Tests: totals cards; Upcoming/Past lists with "12 / 100 sold" and a progress bar with `aria-valuenow`, demo revenue; demo events tagged "Demo"; empty state with Create Event link; error state.
- [ ] Implement; commit.

### Task 4: Event dashboard page

**Files:** `frontend/components/organizer/event_dashboard.jsx`, route `/organizer/events/:eventId`, tests. Event page gets a "Manage event" link for hosts; deleting from the event page returns to `/organizer`.

- [ ] Tests: sales by ticket type table; attendee list (name, tickets, code) and empty state "No one has tickets yet"; Edit/View links; seeded event shows the demo note instead of Edit; 404 → "We couldn't find that event" with link back.
- [ ] Implement; commit.

### Task 5: Central 401 handling and host-only edit page

**Files:** `frontend/util/api.js` (`setUnauthorizedHandler(fn)`), `frontend/eventcube.jsx` (registers `expireSession`), `frontend/components/events/edit_form_event_container.jsx` (non-host sees "Only the host can edit this event" with a link to the event; seeded event shows the demo note), tests.

- [ ] Tests: apiFetch calls the handler on 401 and still rejects; not on 422; edit page for someone else's event shows the message, not the form.
- [ ] Implement; commit.

## Phase close

Final whole-phase review; fix Critical/Important test-first; README + memory.
