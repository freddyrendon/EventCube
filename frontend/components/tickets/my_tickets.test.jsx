import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import * as OrderUtil from "../../util/order_util";
import MyTickets from "./my_tickets";

vi.mock("../../util/order_util", () => ({ fetchOrders: vi.fn(), cancelOrder: vi.fn() }));

const order = (overrides = {}) => ({
  id: 1, code: "EC-AAA111", status: "active", total_cents: 5000, cancelled_at: null,
  event: { id: 7, event_title: "Rooftop Jazz", starts_at: "2099-01-16T00:00:00Z", ends_at: "2099-01-16T03:00:00Z",
           time_zone: "America/New_York", venue_name: "The Roof", city: "Brooklyn", photoUrl: null },
  items: [{ name: "General Admission", quantity: 2, unit_price_cents: 2500 }],
  ...overrides,
});

const renderPage = (state) => render(
  <MemoryRouter initialEntries={[{ pathname: "/tickets", state }]}><MyTickets /></MemoryRouter>
);

describe("MyTickets", () => {
  beforeEach(() => vi.clearAllMocks());

  it("shows upcoming and past orders with event, tickets, code and total", async () => {
    OrderUtil.fetchOrders.mockResolvedValue({
      upcoming: [order()],
      past: [order({ id: 2, code: "EC-OLD222", total_cents: 0, items: [{ name: "Free RSVP", quantity: 1, unit_price_cents: 0 }],
                     event: { ...order().event, id: 8, event_title: "Park Cleanup", starts_at: "2001-01-01T15:00:00Z" } })],
    });
    renderPage();

    const upcoming = await screen.findByRole("region", { name: "Upcoming" });
    expect(within(upcoming).getByRole("link", { name: "Rooftop Jazz" }).getAttribute("href")).toBe("/events/7");
    expect(within(upcoming).getByText("2 × General Admission")).toBeTruthy();
    expect(within(upcoming).getByText("EC-AAA111")).toBeTruthy();
    expect(within(upcoming).getByText("$50.00")).toBeTruthy();
    const past = screen.getByRole("region", { name: "Past" });
    expect(within(past).getByText("Park Cleanup")).toBeTruthy();
    expect(within(past).queryByRole("button", { name: /Cancel/ })).toBeNull();
  });

  it("points to events when there are no tickets yet", async () => {
    OrderUtil.fetchOrders.mockResolvedValue({ upcoming: [], past: [] });
    renderPage();

    expect(await screen.findByText("You don't have any tickets yet.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Find events" }).getAttribute("href")).toBe("/events");
  });

  it("confirms a just-placed order", async () => {
    OrderUtil.fetchOrders.mockResolvedValue({ upcoming: [order()], past: [] });
    renderPage({ placedOrder: "EC-AAA111" });

    expect(await screen.findByText("You're going! Order EC-AAA111 is confirmed.")).toBeTruthy();
  });

  it("cancels an order after an inline confirmation", async () => {
    OrderUtil.fetchOrders.mockResolvedValue({ upcoming: [order()], past: [] });
    OrderUtil.cancelOrder.mockResolvedValue(order({ status: "cancelled", cancelled_at: "2098-12-01T00:00:00Z" }));
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Cancel order" }));
    expect(OrderUtil.cancelOrder).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Yes, cancel EC-AAA111" }));

    expect(await screen.findByText("Cancelled")).toBeTruthy();
    expect(OrderUtil.cancelOrder).toHaveBeenCalledWith(1);
    expect(screen.queryByRole("button", { name: "Cancel order" })).toBeNull();
  });

  it("keeps the order and shows why a cancel failed", async () => {
    OrderUtil.fetchOrders.mockResolvedValue({ upcoming: [order()], past: [] });
    OrderUtil.cancelOrder.mockRejectedValue({ status: 422, responseJSON: ["This event has already started, so the order can't be cancelled."] });
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Cancel order" }));
    fireEvent.click(screen.getByRole("button", { name: "Yes, cancel EC-AAA111" }));

    expect(await screen.findByText("This event has already started, so the order can't be cancelled.")).toBeTruthy();
  });

  it("says when tickets couldn't be loaded", async () => {
    OrderUtil.fetchOrders.mockRejectedValue({ status: 500 });
    renderPage();

    expect(await screen.findByText("Your tickets couldn't be loaded. Please try again.")).toBeTruthy();
  });
});
