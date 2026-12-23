import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../../store/store";
import Home from "./home";

vi.mock("../../util/event_util", () => ({
  fetchEvents: vi.fn(() => Promise.resolve({ events: [], page: 1, total_pages: 1, total_count: 0, cities: [] })),
}));

const Where = () => { const l = useLocation(); return <p>at {l.pathname}{l.search}</p>; };

const renderHome = () => render(
  <Provider store={configureStore()}>
    <MemoryRouter initialEntries={["/"]}>
      <Routes><Route path="/" element={<Home />} /><Route path="/events" element={<Where />} /></Routes>
    </MemoryRouter>
  </Provider>
);

describe("Home", () => {
  it("links each category tile to that category's events", () => {
    renderHome();

    expect(screen.getByRole("link", { name: "Food & Drink" }).getAttribute("href")).toBe("/events?category=food-drink");
    expect(screen.getByRole("link", { name: "Performing & Visual Arts" }).getAttribute("href")).toBe("/events?category=performing-visual-arts");
  });

  it("links the quick date tabs to filtered events", () => {
    renderHome();

    expect(screen.getByRole("link", { name: "This weekend" }).getAttribute("href")).toBe("/events?date=weekend");
    expect(screen.getByRole("link", { name: "Today" }).getAttribute("href")).toBe("/events?date=today");
  });

  it("opens a city's events from the city picker", () => {
    renderHome();

    fireEvent.change(screen.getByLabelText("Popular in"), { target: { value: "Chicago" } });

    expect(screen.getByText("at /events?city=Chicago")).toBeTruthy();
  });

  it("doesn't link to the outside survey copied from the original site", () => {
    renderHome();

    expect(screen.queryByText(/Start here/)).toBeNull();
  });
});
