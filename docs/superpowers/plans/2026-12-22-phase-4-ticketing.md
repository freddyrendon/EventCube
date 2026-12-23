# Phase 4 — Ticketing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Events have ticket types; signed-in users get tickets through a demo checkout that can't oversell, see them under My Tickets, and can cancel upcoming orders.

**Architecture:** New `TicketType`, `Order`, `OrderItem` models. Orders are placed by a `PlaceOrder` service that locks the event's ticket types (`FOR UPDATE`) inside a transaction, so concurrent checkouts can't oversell. Remaining counts come from active (non-cancelled) order items. The event JSON gains `ticket_types` with `remaining` and `on_sale`. Frontend: a tickets panel on the event page, a My Tickets page, and ticket-type rows in the event form.

**Tech Stack:** Rails 8.1 + Minitest, React 18 + Redux Toolkit + React Router 7, Vitest.

**Spec:** docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md (§ Ticketing, My Tickets, data model)

## Global Constraints

- Money is integer cents (`price_cents`), USD, formatted with `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`; `0` shows "Free".
- No real payments. Paid checkout shows: "Demo checkout — no card is charged."
- Per-order limit: 10 tickets in total. Quantities are whole numbers ≥ 0.
- Tickets can be bought only while on sale: before the ticket type's `sales_end_at` (or, if blank, before the event starts) and while the event hasn't started.
- Orders are only cancellable by their owner and only before the event starts; cancelling returns inventory.
- Host is never a param; an order's user is always `current_user`.
- Seeded (demo) events can't be edited, but their tickets can be bought.
- Workflow as before: issue → branch → PR → review → green CI → merge commit.

## Review Focus

1. Two checkouts racing for the last ticket: exactly one succeeds (row lock), the other gets "Only 0 left".
2. A host lowering a ticket type's quantity below what's already sold, or deleting a type with sales: refused with a clear message.
3. Ticket quantities like `"-1"`, `"2.5"`, `"abc"`, or a ticket type from another event: 422, never a 500 or an order.
4. Cancelling someone else's order or an order for an event that has started: 404 / 422.
5. Nightly `demo:reset` must not let visitor orders drain demo events' inventory over time.

---

### Task 1: Ticket types (model, API, seeds)

**Files:** migration (create `ticket_types`, drop `registrations`), `app/models/ticket_type.rb`, `app/models/event.rb` (`has_many :ticket_types, dependent: :destroy`, `accepts_nested_attributes_for :ticket_types, allow_destroy: true`), `events_controller#event_params` (`ticket_types_attributes: [:id, :name, :price_cents, :quantity, :sales_end_at_local, :_destroy]`), `_event.json.jbuilder`, `lib/demo_seed.rb` + `db/seeds/demo_events.yml` (`tickets:` per event), tests `test/models/ticket_type_test.rb`, `test/integration/api/events_test.rb`, `test/lib/demo_seed_test.rb`.

**Interfaces — Produces:** `TicketType#sold -> Integer` (active order items), `#remaining`, `#on_sale?(now = Time.current)`; event JSON `ticket_types: [{ id, name, price_cents, quantity, remaining, sales_end_at, on_sale }]` ordered by price then id.

- [ ] Tests: name/price/quantity validations (price ≥ 0, quantity 1..10000); quantity can't drop below sold; a type with sales can't be destroyed; nested create via API; seeded events each get ≥ 1 ticket type, idempotent.
- [ ] Implement; `Event#on_sale?`-related fields in JSON; commit.

### Task 2: Orders API (place, list, cancel)

**Files:** migration (`orders`: user, event, code unique, status `active|cancelled`, `cancelled_at`; `order_items`: order, ticket_type, quantity, `unit_price_cents`), `app/models/order.rb`, `app/models/order_item.rb`, `app/services/place_order.rb`, `app/controllers/api/orders_controller.rb`, views, routes `resources :orders, only: [:index, :create] { member { patch :cancel } }`, `DemoSeed.reset!` clears visitor orders, tests `test/services/place_order_test.rb`, `test/integration/api/orders_test.rb`.

**Interfaces — Produces:** `POST /api/orders { order: { event_id, items: [{ ticket_type_id, quantity }] } }` → 201 order JSON `{ id, code, status, total_cents, created_at, event: {id, event_title, starts_at, ends_at, time_zone, venue_name, city, photoUrl}, items: [{ name, quantity, unit_price_cents }] }`; `GET /api/orders` → `{ upcoming: [...], past: [...] }`; `PATCH /api/orders/:id/cancel` → order JSON. Errors are JSON string arrays with 422 (401 logged out, 404 not owner).

- [ ] Tests: happy path snapshots prices; total over 10 refused; zero tickets refused; bad quantities refused; type from another event refused; sold out/"Only N left"; off-sale refused; concurrent last ticket (two threads) → one order; cancel returns inventory; cancel others' → 404; cancel after start → 422; code format `EC-` + 6 uppercase alphanumerics; reset deletes visitor orders older than a day and keeps demo user's seeded orders.
- [ ] Implement; commit.

### Task 3: Tickets panel and checkout on the event page

**Files:** `frontend/components/tickets/tickets_panel.jsx`, `frontend/util/money.js`, `frontend/util/order_util.js`, `frontend/reducers/orders_slice.js`, event page sidebar, tests.

- [ ] Tests: lists types with price/"Free" and "N left"; sold-out and "Sales ended" states disable selection; past event shows "This event has ended"; quantity steppers capped by remaining and the 10 total; total updates; logged-out "Get tickets" goes to login and back; confirm posts the order and navigates to `/tickets` with a confirmation banner; server error shown in panel; demo note shown when total > 0.
- [ ] Implement; commit.

### Task 4: My Tickets

**Files:** `frontend/components/tickets/my_tickets.jsx`, route `/tickets` (RequireAuth), nav link "Tickets", tests.

- [ ] Tests: Upcoming / Past sections with event, date, items, code, total; empty state links to `/events`; Cancel asks for confirmation inline (no browser dialog), calls the API, moves the order to cancelled state; banner for a just-placed order code.
- [ ] Implement; commit.

### Task 5: Ticket types in the event form

**Files:** `frontend/components/events/ticket_type_fields.jsx`, create/edit forms append `event[ticket_types_attributes][i][...]` to FormData, tests.

- [ ] Tests: create form starts with one "General Admission" free row; add/remove rows; edit form shows existing rows (removing marks `_destroy`); server errors (e.g. "Quantity can't be less than the 3 already sold") shown.
- [ ] Implement; commit.

## Phase close

Final whole-phase review (fresh reviewer, most capable model); fix Critical/Important test-first; README + memory.
