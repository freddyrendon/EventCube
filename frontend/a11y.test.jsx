import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import axe from "axe-core";
import configureStore from "./store/store";
import App from "./components/app";

const event = {
  id: 5, host_id: 1, event_title: "Rooftop Jazz", event_body: "Music.", starts_at: "2099-01-16T00:00:00Z",
  ends_at: "2099-01-16T03:00:00Z", time_zone: "America/New_York", venue_name: "Roof", city: "Brooklyn", seeded: true,
  photoUrl: "https://example.com/jazz.jpg", host: { id: 1, first_name: "Demo" }, category: { id: 1, title: "Music", slug: "music" },
  ticket_types: [{ id: 1, name: "GA", price_cents: 1500, quantity: 100, remaining: 90, on_sale: true }],
};
vi.mock("./util/event_util", () => ({
  fetchEvents: vi.fn(() => Promise.resolve({ events: [event], page: 1, total_pages: 1, total_count: 1, cities: ["Brooklyn"] })),
  fetchEvent: vi.fn(() => Promise.resolve(event)),
}));
vi.mock("./util/category_util", () => ({ fetchCategories: () => Promise.resolve([{ id: 1, title: "Music", slug: "music" }]) }));
vi.mock("./util/organizer_util", () => ({
  fetchMyEvents: vi.fn(() => Promise.resolve({
    upcoming: [{ ...event, tickets_sold: 10, capacity: 100, revenue_cents: 15000, orders_count: 4 }], past: [],
    totals: { events: 1, tickets_sold: 10, revenue_cents: 15000 },
  })),
}));

const check = async (path, ready, session) => {
  const { container } = render(
    <Provider store={configureStore(session ? { session } : {})}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></Provider>
  );
  await ready();
  // jsdom can't compute colors, so contrast is checked by hand (tokens.scss).
  const results = await axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
  return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
};

describe("accessibility (axe)", () => {
  it("home", async () => expect(await check("/", () => screen.findAllByText("Rooftop Jazz"))).toEqual([]));
  it("browse", async () => expect(await check("/events", () => screen.findByText("Rooftop Jazz"))).toEqual([]));
  it("event page", async () => expect(await check("/events/5", () => screen.findByRole("heading", { level: 1, name: "Rooftop Jazz" }))).toEqual([]));
  it("log in", async () => expect(await check("/login", () => screen.findByRole("heading", { name: "Log in" }))).toEqual([]));
  it("organizer dashboard", async () => expect(await check("/organizer", () => screen.findByRole("heading", { name: "Your events" }),
    { currentUser: { id: 1, email: "demo@user.com" } })).toEqual([]));
});
