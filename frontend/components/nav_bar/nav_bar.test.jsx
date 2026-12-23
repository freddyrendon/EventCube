import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../../store/store";
import NavBar from "./nav_bar";

const Where = () => { const l = useLocation(); return <p>at {l.pathname}{l.search}</p>; };

const renderNav = (currentUser = null, at = "/") => render(
  <Provider store={configureStore(currentUser ? { session: { currentUser } } : {})}>
    <MemoryRouter initialEntries={[at]}>
      <NavBar />
      <Routes><Route path="*" element={<Where />} /></Routes>
    </MemoryRouter>
  </Provider>
);

describe("NavBar", () => {
  it("offers the demo, log in and sign up to visitors", () => {
    renderNav();

    expect(screen.getByRole("button", { name: "Try the demo" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Log in" }).getAttribute("href")).toBe("/login");
    expect(screen.getByRole("link", { name: "Sign up" }).getAttribute("href")).toBe("/signup");
  });

  it("searches events", () => {
    renderNav();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search events" }), { target: { value: "jazz" } });
    fireEvent.submit(screen.getByRole("search"));

    expect(screen.getByText("at /events?q=jazz")).toBeTruthy();
  });

  it("has a menu button for small screens that opens, closes and closes on Escape", () => {
    renderNav();
    const menu = screen.getByRole("button", { name: "Menu" });

    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(menu.getAttribute("aria-controls")).className).toContain("open");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("gives logged-in users their pages and a keyboard-usable account menu", () => {
    renderNav({ id: 1, email: "demo@user.com", first_name: "Demo" });

    ["Create event", "Organize", "Tickets", "Saved"].forEach((name) => expect(screen.getByRole("link", { name })).toBeTruthy());
    const account = screen.getByRole("button", { name: /demo@user\.com/ });
    expect(account.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(account);
    expect(screen.getByRole("button", { name: "Log out" })).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("button", { name: "Log out" })).toBeNull();
  });

  it("marks Browse as current only on the browse page itself", () => {
    renderNav({ id: 1, email: "demo@user.com" }, "/events/new");

    expect(screen.getByRole("link", { name: "Browse" }).getAttribute("aria-current")).toBeNull();
  });

  it("returns focus to the button that opened a menu when Escape closes it", () => {
    renderNav({ id: 1, email: "demo@user.com", first_name: "Demo" });
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    screen.getByRole("link", { name: "Saved" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.activeElement).toBe(menu);

    const account = screen.getByRole("button", { name: /demo@user\.com/ });
    fireEvent.click(account);
    screen.getByRole("button", { name: "Log out" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(document.activeElement).toBe(account);
  });

  it("closes the account menu on a click outside it", () => {
    renderNav({ id: 1, email: "demo@user.com", first_name: "Demo" });
    fireEvent.click(screen.getByRole("button", { name: /demo@user\.com/ }));
    fireEvent.mouseDown(screen.getByText("at /"));
    expect(screen.queryByRole("button", { name: "Log out" })).toBeNull();
  });

  it("closes the phone menu after any link in it is used, even one to the current page", () => {
    renderNav(null, "/events");
    const menu = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("link", { name: "Browse" }));
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("closes menus when someone logs in or out", () => {
    const store = configureStore();
    render(<Provider store={store}><MemoryRouter><NavBar /></MemoryRouter></Provider>);
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    act(() => { store.dispatch({ type: "RECEIVE_CURRENT_USER", currentUser: { id: 1, email: "demo@user.com" } }); });
    expect(screen.getByRole("button", { name: "Menu" }).getAttribute("aria-expanded")).toBe("false");
  });
});
