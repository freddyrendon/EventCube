import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../../store/store";
import * as EventUtil from "../../util/event_util";
import BrowsePage from "./event_index";

vi.mock("../../util/event_util", () => ({ fetchEvents: vi.fn() }));
vi.mock("../../util/category_util", () => ({
  fetchCategories: () => Promise.resolve([{ id: 1, title: "Music", slug: "music" }, { id: 2, title: "Food & Drink", slug: "food-drink" }]),
}));

const jazz = {
  id: 5, event_title: "Rooftop Jazz", starts_at: "2027-01-16T00:00:00Z", time_zone: "America/New_York",
  venue_name: "Roof", city: "Brooklyn", category: { id: 1, title: "Music", slug: "music" }, photoUrl: null,
};
const result = (events, extra = {}) => ({ events, page: 1, total_pages: 1, total_count: events.length, cities: ["Austin", "Brooklyn"], ...extra });

const Location = () => <p data-testid="location">{useLocation().search}</p>;

const renderAt = (path) => {
  render(
    <Provider store={configureStore()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="/events" element={<><BrowsePage /><Location /></>} /></Routes>
      </MemoryRouter>
    </Provider>
  );
};
const lastFilters = () => EventUtil.fetchEvents.mock.calls.at(-1)[0];

describe("BrowsePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    EventUtil.fetchEvents.mockResolvedValue(result([jazz]));
  });

  it("has a page heading for screen readers", async () => {
    renderAt("/events");
    expect(screen.getByRole("heading", { level: 1, name: "Browse events" })).toBeTruthy();
    await screen.findByText("Rooftop Jazz");
  });

  it("loads the filters in the URL, plus the browser's time zone", async () => {
    renderAt("/events?category=music&city=Austin&date=weekend&q=jazz&page=2");

    await screen.findByText("Rooftop Jazz");
    expect(lastFilters()).toEqual({
      q: "jazz", category: "music", city: "Austin", date: "weekend", page: "2",
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });

  it("still understands the old ?search= links", async () => {
    renderAt("/events?search=tacos");

    await screen.findByText("Rooftop Jazz");
    expect(lastFilters().q).toBe("tacos");
  });

  it("puts a chosen filter in the URL and goes back to page 1", async () => {
    renderAt("/events?page=3");
    await screen.findByText("Rooftop Jazz");

    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "today" } });

    expect(screen.getByTestId("location").textContent).toBe("?date=today");
    await vi.waitFor(() => expect(lastFilters()).toMatchObject({ date: "today" }));
    expect(lastFilters().page).toBeUndefined();
  });

  it("offers the cities that have events and the categories", async () => {
    renderAt("/events");
    await screen.findByText("Rooftop Jazz");

    expect(screen.getByRole("option", { name: "Austin" })).toBeTruthy();
    expect(await screen.findByRole("option", { name: "Food & Drink" })).toBeTruthy();
  });

  it("searches from the search box", async () => {
    renderAt("/events?city=Austin");
    await screen.findByText("Rooftop Jazz");

    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "taco tour" } });
    fireEvent.submit(screen.getByLabelText("Search"));

    expect(screen.getByTestId("location").textContent).toBe("?city=Austin&q=taco+tour");
  });

  it("clears every filter", async () => {
    renderAt("/events?city=Austin&date=today");
    await screen.findByText("Rooftop Jazz");

    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));

    expect(screen.getByTestId("location").textContent).toBe("");
  });

  it("explains an empty result and offers to clear the filters", async () => {
    EventUtil.fetchEvents.mockResolvedValue(result([]));
    renderAt("/events?city=Austin");

    expect(await screen.findByText("No events match these filters.")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "Clear filters" }).length).toBeGreaterThan(0);
  });

  it("pages forward with the Next button and hides paging on a single page", async () => {
    EventUtil.fetchEvents.mockResolvedValue(result([jazz], { total_pages: 3, total_count: 30 }));
    renderAt("/events?city=Austin");
    await screen.findByText("Rooftop Jazz");

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByTestId("location").textContent).toBe("?city=Austin&page=2");
  });

  it("has no paging buttons when everything fits on one page", async () => {
    renderAt("/events");
    await screen.findByText("Rooftop Jazz");

    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
  });

  it("links each card to its event page", async () => {
    renderAt("/events");

    const link = await screen.findByRole("link", { name: /Rooftop Jazz/ });
    expect(link.getAttribute("href")).toBe("/events/5");
  });
});
