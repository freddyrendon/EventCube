import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import configureStore from "../store/store";
import * as EventUtil from "../util/event_util";
import * as OrderUtil from "../util/order_util";
import * as OrganizerUtil from "../util/organizer_util";
import App from "./app";
import BrowsePage from "./events/event_index";
import MyTickets from "./tickets/my_tickets";
import SavedEvents from "./likes/saved_events";
import EventDashboard from "./organizer/event_dashboard";

vi.mock("../util/event_util", () => ({ fetchEvents: vi.fn(), fetchEvent: vi.fn() }));
vi.mock("../util/order_util", () => ({ fetchOrders: vi.fn() }));
vi.mock("../util/organizer_util", () => ({ fetchMyEvent: vi.fn(), fetchMyEvents: vi.fn() }));
vi.mock("../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

const page = { events: [], page: 1, total_pages: 1, total_count: 0, cities: [] };
const user = { id: 1, email: "demo@user.com" };
const renderWith = (ui, { path = "/", route = "*" } = {}) => render(
  <Provider store={configureStore({ session: { currentUser: user } })}>
    <MemoryRouter initialEntries={[path]}><Routes><Route path={route} element={ui} /></Routes></MemoryRouter>
  </Provider>
);

describe("loading and error states", () => {
  beforeEach(() => vi.clearAllMocks());

  it("browse shows loading, then an error that retries", async () => {
    EventUtil.fetchEvents.mockRejectedValueOnce({ status: 500 }).mockResolvedValueOnce(page);
    renderWith(<BrowsePage />, { path: "/events" });

    expect(screen.getByRole("status").textContent).toContain("Loading events");
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("No upcoming events yet.")).toBeTruthy();
    expect(EventUtil.fetchEvents).toHaveBeenCalledTimes(2);
  });

  it("My Tickets retries after a failure", async () => {
    OrderUtil.fetchOrders.mockRejectedValueOnce({ status: 500 }).mockResolvedValueOnce({ upcoming: [], past: [] });
    renderWith(<MyTickets />);

    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText("You don't have any tickets yet.")).toBeTruthy();
  });

  it("Saved shows loading instead of 'nothing saved' while it loads, and an error with retry", async () => {
    EventUtil.fetchEvents.mockRejectedValueOnce({ status: 500 }).mockResolvedValueOnce(page);
    renderWith(<SavedEvents />);

    expect(screen.queryByText(/Nothing saved yet/)).toBeNull();
    fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
    expect(await screen.findByText(/Nothing saved yet/)).toBeTruthy();
  });

  it("the event dashboard tells a server error apart from a missing event", async () => {
    OrganizerUtil.fetchMyEvent.mockRejectedValueOnce({ status: 500 });
    renderWith(<EventDashboard />, { path: "/organizer/events/7", route: "/organizer/events/:eventId" });

    expect(await screen.findByText("This event couldn't be loaded.")).toBeTruthy();
    expect(screen.queryByText("We couldn't find that event.")).toBeNull();
  });

  it("an unknown address shows a 404 page", () => {
    render(<Provider store={configureStore()}><MemoryRouter initialEntries={["/no/such/page"]}><App /></MemoryRouter></Provider>);

    expect(screen.getByRole("heading", { name: "We couldn't find that page" })).toBeTruthy();
  });
});
