# Phase 6 — Design & Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** EventCube looks like its own product: an original visual identity, no Eventbrite assets, colors or copy, consistent pages that work on a phone, clear loading/empty/error states, and accessible basics.

**Architecture:** CSS custom properties in `app/assets/stylesheets/tokens.scss` are the single source of colors, type, radius and spacing; every stylesheet uses them. A `Logo` React component (inline SVG cube mark + wordmark) replaces image logos. The two class-based event forms become one function-component `EventForm` used by create and edit. Axe checks run in Vitest on the main pages.

**Tech Stack:** SCSS (dart-sass), React 18, Vitest + Testing Library + axe-core.

**Spec:** docs/superpowers/specs/2026-12-22-eventcube-revamp-design.md (Phase 6: new visual identity, responsive pass, empty/error/loading states, accessibility basics, remove Eventbrite assets)

## Global Constraints

- Identity (Ruling — spec leaves it open): "EventCube" wordmark with an isometric cube mark. Palette: ink `#17142f`, primary violet `#5b3df5` (hover `#4a2fd6`), accent coral `#ff6b4a`, muted text `#5f5b73`, line `#e7e5ef`, surface `#f7f6fc`, danger `#b42318`, success `#137a4a`. Type: system UI stack (no web-font download). Radius 10px cards / 999px pills.
- Text on colored backgrounds meets WCAG AA contrast (4.5:1 body).
- No Eventbrite name, logo, images, hex colors (`#d1410c`, `#1e0a3c`, `#f05537`, `#F7682F`) or copied SVG paths anywhere in `app/` or `frontend/`.
- Works at 375px wide with no horizontal scroll.
- Workflow as before.

## Review Focus

1. Keyboard-only: every control reachable, visible focus ring, mobile menu opens/closes with keyboard and Escape.
2. A 375px viewport on browse, event, tickets, organizer and forms: no overflow, tap targets ≥ 40px.
3. Slow or failing API on browse/event/my tickets/dashboard: a loading state then an error with a retry, never a blank page.
4. The rewritten event form must keep every behavior the class forms had (time zone, venue/city, category, ticket types, photo checks, errors, seeded/host guards) — create and edit.
5. Unknown URL: a real 404 page with a way home.

---

### Task 1: Tokens, logo and removing Eventbrite assets

**Files:** `app/assets/stylesheets/tokens.scss` (imported first by `application.sass.scss`), all stylesheets switched to `var(--…)`, `frontend/components/brand/logo.jsx`, `app/assets/images/favicon.svg`, layout favicon tag; delete `eventbrite.jpeg`, `ninaboesch2edit.png`, `nyc.jpeg`, `logo.png`; test `frontend/brand_guard.test.js`.

- [ ] Test: scans `app/assets` and `frontend` text files: no `eventbrite` (case-insensitive) and none of the four Eventbrite hex colors; `Logo` renders an accessible name "EventCube home".
- [ ] Implement; commit.

### Task 2: Header, footer and home

**Files:** `nav_bar.jsx` (Logo, search, links; under 768px a "Menu" button toggles a panel, Escape closes), `frontend/footer/footer.jsx` (project credit + GitHub link), `homepage/home.jsx` (new hero: headline "Find something worth leaving the house for", search + "Browse events" CTA, city pills, date pills, category grid from the API with icons, embedded upcoming events), styles.

- [ ] Tests: menu button has `aria-expanded` and toggles; Escape closes; home hero search navigates to `/events?q=`; category tiles link to `/events?category=<slug>`; no old copied SVG.
- [ ] Implement; commit.

### Task 3: Auth pages

**Files:** `session_form.jsx` (labelled fields, inline errors, "Try the demo" button, link between log in / sign up, a "Your session ended. Please log in again." notice when sent by an expired session), `signin_page.scss` (no stock photo; brand panel), `actions/session.js` `expireSession` flags the notice.

- [ ] Tests: fields have labels; demo button logs in; session-ended notice shows after `expireSession` and not on a normal visit.
- [ ] Implement; commit.

### Task 4: One event form

**Files:** `frontend/components/events/event_form.jsx` (function component: sections Basics / When & where / Tickets / Photo; props `initialEvent`, `onSubmit(formData)`, `submitLabel`), create and edit containers use it; delete `create_form_event.jsx`/`edit_form_event.jsx` after tests move; `event_form.scss` rewritten; adds the optional per-ticket "Sales end" field.

- [ ] Tests: all existing create/edit tests pass against the new form (moved, not weakened); sales end round-trips as `sales_end_at_local`; labelled inputs.
- [ ] Implement; commit.

### Task 5: States, 404 and accessibility

**Files:** `frontend/components/common/{loading.jsx,error_state.jsx,not_found.jsx}`, used by browse, event, my tickets, saved, dashboards; catch-all route `*` → NotFound; skip link in layout; global `:focus-visible` style; axe tests `frontend/a11y.test.jsx` for home, browse, event, login, dashboard.

- [ ] Tests: error state has a "Try again" button that refetches; unknown route renders "We couldn't find that page"; axe reports no violations on the five pages.
- [ ] Implement; commit.

### Task 6: Responsive pass and CSS cleanup

**Files:** all stylesheets; remove unused selectors (old `eds-*`, `fullbleed`, `feed-*` etc.); event page, cards, tickets panel, My Tickets and organizer at 375/768/1280.

- [ ] Check in the browser at 375, 768 and 1280 widths; screenshots saved for the README (Phase 7).
- [ ] Commit.

## Phase close

Final whole-phase review; fix Critical/Important test-first; README + memory.
