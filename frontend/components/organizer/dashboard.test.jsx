import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import * as OrganizerUtil from "../../util/organizer_util";
import Dashboard from "./dashboard";

vi.mock("../../util/organizer_util", () => ({ fetchMyEvents: vi.fn() }));

const row = (overrides = {}) => ({
  id: 7, event_title: "Rooftop Jazz", starts_at: "2099-01-16T00:00:00Z", ends_at: "2099-01-16T03:00:00Z",
  time_zone: "America/New_York", city: "Brooklyn", venue_name: "Roof", seeded: false, photoUrl: null,
  tickets_sold: 12, capacity: 100, revenue_cents: 30000, orders_count: 6, ...overrides,
});

const renderPage = () => render(<MemoryRouter><Dashboard /></MemoryRouter>);

describe("Organizer dashboard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows totals and each event's sales", async () => {
    OrganizerUtil.fetchMyEvents.mockResolvedValue({
      upcoming: [row(), row({ id: 8, event_title: "Demo Picnic", seeded: true, tickets_sold: 0, capacity: 0, revenue_cents: 0 })],
      past: [row({ id: 9, event_title: "Old Show", starts_at: "2001-01-01T00:00:00Z", ends_at: "2001-01-01T02:00:00Z" })],
      totals: { events: 3, tickets_sold: 24, revenue_cents: 60000 },
    });
    renderPage();

    const totals = await screen.findByRole("region", { name: "Totals" });
    expect(within(totals).getByText("3")).toBeTruthy();
    expect(within(totals).getByText("24")).toBeTruthy();
    expect(within(totals).getByText("$600.00")).toBeTruthy();

    const upcoming = screen.getByRole("region", { name: "Upcoming" });
    expect(within(upcoming).getByRole("link", { name: "Rooftop Jazz" }).getAttribute("href")).toBe("/organizer/events/7");
    expect(within(upcoming).getByText("12 / 100 sold")).toBeTruthy();
    expect(within(upcoming).getAllByRole("progressbar")[0].getAttribute("aria-valuenow")).toBe("12");
    expect(within(upcoming).getByText("$300.00 demo revenue")).toBeTruthy();
    expect(within(upcoming).getByText("Demo")).toBeTruthy();
    expect(within(upcoming).getByText("0 / 0 sold")).toBeTruthy();

    expect(within(screen.getByRole("region", { name: "Past" })).getByText("Old Show")).toBeTruthy();
  });

  it("invites a new host to create their first event", async () => {
    OrganizerUtil.fetchMyEvents.mockResolvedValue({ upcoming: [], past: [], totals: { events: 0, tickets_sold: 0, revenue_cents: 0 } });
    renderPage();

    expect(await screen.findByText("You haven't created any events yet.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Create an event" }).getAttribute("href")).toBe("/events/new");
  });

  it("says when the dashboard couldn't load", async () => {
    OrganizerUtil.fetchMyEvents.mockRejectedValue({ status: 500 });
    renderPage();

    expect(await screen.findByText("Your events couldn't be loaded. Please try again.")).toBeTruthy();
  });
});
