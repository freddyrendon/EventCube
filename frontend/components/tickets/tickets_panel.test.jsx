import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../../store/store";
import * as OrderUtil from "../../util/order_util";
import TicketsPanel from "./tickets_panel";

vi.mock("../../util/order_util", () => ({ createOrder: vi.fn() }));
vi.mock("../../util/event_util", () => ({ fetchEvent: vi.fn(() => new Promise(() => {})) }));

const future = "2099-01-16T00:00:00Z";
const baseEvent = {
  id: 7, event_title: "Rooftop Jazz", starts_at: future, ends_at: "2099-01-16T03:00:00Z", time_zone: "America/New_York",
  ticket_types: [
    { id: 1, name: "General Admission", price_cents: 2500, quantity: 100, remaining: 40, on_sale: true },
    { id: 2, name: "VIP", price_cents: 6300, quantity: 20, remaining: 3, on_sale: true },
  ],
};

const Where = () => { const l = useLocation(); return <p>at {l.pathname} {l.state?.placedOrder || l.state?.from || ""}</p>; };

const renderPanel = (event = baseEvent, session = { currentUser: { id: 1 } }) => render(
  <Provider store={configureStore(session ? { session } : {})}>
    <MemoryRouter initialEntries={["/events/7"]}>
      <Routes>
        <Route path="/events/7" element={<TicketsPanel event={event} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  </Provider>
);

const plus = (name) => fireEvent.click(screen.getByRole("button", { name: `Add one ${name}` }));

describe("TicketsPanel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists each ticket type with its price and how many are left when few remain", () => {
    renderPanel();

    expect(screen.getByText("General Admission")).toBeTruthy();
    expect(screen.getByText("$25.00")).toBeTruthy();
    expect(screen.getByText("Only 3 left")).toBeTruthy();
    expect(screen.queryByText("Only 40 left")).toBeNull();
  });

  it("shows Free for free tickets and no payment note", () => {
    renderPanel({ ...baseEvent, ticket_types: [{ id: 3, name: "Free RSVP", price_cents: 0, quantity: 100, remaining: 100, on_sale: true }] });

    expect(screen.getByText("Free")).toBeTruthy();
    plus("Free RSVP");
    expect(screen.queryByText(/no card is charged/)).toBeNull();
  });

  it("adds up the total and notes that checkout is a demo", () => {
    renderPanel();

    plus("General Admission");
    plus("General Admission");
    plus("VIP");

    expect(screen.getByText("Total: $113.00")).toBeTruthy();
    expect(screen.getByText("Demo checkout — no card is charged.")).toBeTruthy();
  });

  it("won't go past what's left or 10 tickets in total", () => {
    renderPanel();

    for (let i = 0; i < 5; i += 1) plus("VIP");
    expect(screen.getByLabelText("VIP quantity").textContent).toBe("3");
    for (let i = 0; i < 12; i += 1) plus("General Admission");
    expect(screen.getByLabelText("General Admission quantity").textContent).toBe("7");
    expect(screen.getByRole("button", { name: "Add one General Admission" }).disabled).toBe(true);
  });

  it("marks sold-out and off-sale tickets and doesn't let you pick them", () => {
    renderPanel({ ...baseEvent, ticket_types: [
      { id: 1, name: "General Admission", price_cents: 2500, quantity: 100, remaining: 0, on_sale: true },
      { id: 2, name: "Early Bird", price_cents: 1500, quantity: 50, remaining: 20, on_sale: false },
    ] });

    expect(screen.getByText("Sold out")).toBeTruthy();
    expect(screen.getByText("Sales ended")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Add one General Admission" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add one Early Bird" })).toBeNull();
  });

  it("says when an event has ended", () => {
    renderPanel({ ...baseEvent, starts_at: "2001-01-01T00:00:00Z", ends_at: "2001-01-01T03:00:00Z" });

    expect(screen.getByText("This event has ended.")).toBeTruthy();
  });

  it("says when an event has no tickets", () => {
    renderPanel({ ...baseEvent, ticket_types: [] });

    expect(screen.getByText("No tickets are available for this event.")).toBeTruthy();
  });

  it("sends a logged-out visitor to log in and back", () => {
    renderPanel(baseEvent, null);

    plus("VIP");
    fireEvent.click(screen.getByRole("button", { name: "Get tickets" }));

    expect(screen.getByText("at /login /events/7")).toBeTruthy();
  });

  it("places the order and goes to My Tickets", async () => {
    OrderUtil.createOrder.mockResolvedValue({ id: 9, code: "EC-ABC123" });
    renderPanel();

    plus("VIP");
    fireEvent.click(screen.getByRole("button", { name: "Get tickets" }));

    expect(OrderUtil.createOrder).toHaveBeenCalledWith({ event_id: 7, items: [{ ticket_type_id: 2, quantity: 1 }] });
    expect(await screen.findByText("at /tickets EC-ABC123")).toBeTruthy();
  });

  it("shows why an order failed", async () => {
    OrderUtil.createOrder.mockRejectedValue({ status: 422, responseJSON: ["Only 1 left for VIP."] });
    renderPanel();

    plus("VIP");
    plus("VIP");
    fireEvent.click(screen.getByRole("button", { name: "Get tickets" }));

    expect(await screen.findByText("Only 1 left for VIP.")).toBeTruthy();
  });

  it("can't check out with nothing selected", () => {
    renderPanel();

    expect(screen.getByRole("button", { name: "Get tickets" }).disabled).toBe(true);
  });
});
