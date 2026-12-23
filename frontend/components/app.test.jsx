import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import configureStore from "../store/store";
import App from "./app";

const event = {
  id: 5, host_id: 2, event_title: "Rooftop Jazz", event_body: "Music.", starts_at: "2027-01-16T00:00:00Z",
  ends_at: "2027-01-16T03:00:00Z", time_zone: "America/New_York", venue_name: "Roof", city: "Brooklyn",
  host: { id: 2, first_name: "Maya" }, category: { id: 1, title: "Music", slug: "music" },
};

vi.mock("../util/event_util", () => ({
  fetchEvents: vi.fn(() => Promise.resolve({ events: [event], page: 1, total_pages: 1, total_count: 1, cities: ["Brooklyn"] })),
  fetchEvent: vi.fn(() => Promise.resolve(event)),
}));
vi.mock("../util/category_util", () => ({ fetchCategories: () => Promise.resolve([]) }));

const renderAt = (path, session) => {
  const store = configureStore(session ? { session } : {});
  render(<Provider store={store}><MemoryRouter initialEntries={[path]}><App /></MemoryRouter></Provider>);
};

describe("App routes for a logged-out visitor", () => {
  it("shows the events list", async () => {
    renderAt("/events");

    expect(await screen.findByText("Rooftop Jazz")).toBeTruthy();
  });

  it("shows an event page", async () => {
    renderAt("/events/5");

    expect(await screen.findByText("Rooftop Jazz")).toBeTruthy();
  });

  it("asks for login before creating an event", () => {
    renderAt("/events/new");

    expect(screen.getByRole("heading", { name: "Log in" })).toBeTruthy();
  });

  it("asks for login before showing saved events", () => {
    renderAt("/saved");

    expect(screen.getByRole("heading", { name: "Log in" })).toBeTruthy();
  });

  it("offers a one-click demo login in the header", () => {
    renderAt("/events");

    expect(screen.getByRole("button", { name: "Try the demo" })).toBeTruthy();
  });
});

describe("App routes for a logged-in user", () => {
  it("shows the create form", () => {
    renderAt("/events/new", { currentUser: { id: 1, email: "demo@user.com" } });

    expect(screen.getByPlaceholderText("Event Title")).toBeTruthy();
  });

  it("links to saved events from the header", () => {
    renderAt("/events", { currentUser: { id: 1, email: "demo@user.com" } });

    expect(screen.getByRole("link", { name: "Saved" }).getAttribute("href")).toBe("/saved");
  });
});
