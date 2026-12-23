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

  it("links popular cities to their events", () => {
    renderHome();

    expect(screen.getByRole("link", { name: "Chicago" }).getAttribute("href")).toBe("/events?city=Chicago");
    expect(screen.getByRole("link", { name: "Los Angeles" }).getAttribute("href")).toBe("/events?city=Los%20Angeles");
  });

  it("searches from the hero", () => {
    renderHome();

    fireEvent.change(screen.getByRole("searchbox", { name: "What are you looking for?" }), { target: { value: "taco" } });
    fireEvent.click(screen.getByRole("button", { name: "Find events" }));

    expect(screen.getByText("at /events?q=taco")).toBeTruthy();
  });

  it("has its own headline instead of the copied hero artwork", () => {
    const { container } = renderHome();

    expect(screen.getByRole("heading", { level: 1, name: "Find something worth leaving the house for" })).toBeTruthy();
    expect(container.querySelector("svg path.home-header-text")).toBeNull();
  });

  it("doesn't link to the outside survey copied from the original site", () => {
    renderHome();

    expect(screen.queryByText(/Start here/)).toBeNull();
  });

  it("labels the date shortcuts as a group", () => {
    renderHome();
    expect(screen.getByRole("group", { name: "When" })).toBeTruthy();
  });
});
