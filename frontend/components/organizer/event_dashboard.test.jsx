import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import * as OrganizerUtil from "../../util/organizer_util";
import EventDashboard from "./event_dashboard";

vi.mock("../../util/organizer_util", () => ({ fetchMyEvent: vi.fn() }));

const data = (overrides = {}) => ({
  id: 7, event_title: "Rooftop Jazz", starts_at: "2099-01-16T00:00:00Z", ends_at: "2099-01-16T03:00:00Z",
  time_zone: "America/New_York", city: "Brooklyn", venue_name: "Roof", seeded: false, photoUrl: null,
  tickets_sold: 3, capacity: 110, revenue_cents: 8000, orders_count: 1,
  ticket_types: [
    { id: 1, name: "GA", price_cents: 1500, quantity: 100, sold: 2, revenue_cents: 3000 },
    { id: 2, name: "VIP", price_cents: 5000, quantity: 10, sold: 1, revenue_cents: 5000 },
  ],
  attendees: [{ order_code: "EC-AAA111", name: "Olivia O.", tickets: 3, created_at: "2098-12-01T15:00:00Z" }],
  ...overrides,
});

const renderPage = () => render(
  <MemoryRouter initialEntries={["/organizer/events/7"]}>
    <Routes><Route path="/organizer/events/:eventId" element={<EventDashboard />} /></Routes>
  </MemoryRouter>
);

describe("EventDashboard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows sales by ticket type and the attendees", async () => {
    OrganizerUtil.fetchMyEvent.mockResolvedValue(data());
    renderPage();

    expect(await screen.findByRole("heading", { name: "Rooftop Jazz" })).toBeTruthy();
    expect(OrganizerUtil.fetchMyEvent).toHaveBeenCalledWith("7");
    const sales = screen.getByRole("table", { name: "Sales by ticket type" });
    const vip = within(sales).getByText("VIP").closest("tr");
    expect(Array.from(vip.querySelectorAll("td")).map((td) => td.textContent)).toEqual(["VIP", "$50.00", "1 / 10", "$50.00"]);
    const attendees = screen.getByRole("table", { name: "Attendees" });
    expect(within(attendees).getByText("Olivia O.")).toBeTruthy();
    expect(within(attendees).getByText("EC-AAA111")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Edit event" }).getAttribute("href")).toBe("/events/7/edit");
    expect(screen.getByRole("link", { name: "View event page" }).getAttribute("href")).toBe("/events/7");
  });

  it("says when no one has tickets yet", async () => {
    OrganizerUtil.fetchMyEvent.mockResolvedValue(data({ attendees: [] }));
    renderPage();

    expect(await screen.findByText("No one has tickets yet.")).toBeTruthy();
  });

  it("explains that demo events can't be edited", async () => {
    OrganizerUtil.fetchMyEvent.mockResolvedValue(data({ seeded: true }));
    renderPage();

    expect(await screen.findByText(/demo event/i)).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Edit event" })).toBeNull();
  });

  it("handles an event that isn't yours or doesn't exist", async () => {
    OrganizerUtil.fetchMyEvent.mockRejectedValue({ status: 404 });
    renderPage();

    expect(await screen.findByText("We couldn't find that event.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to your events" }).getAttribute("href")).toBe("/organizer");
  });
});
