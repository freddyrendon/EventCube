import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../store/store";
import { RequireAuth, GuestOnly, safeRedirectPath } from "./route_util";

const Where = () => {
  const location = useLocation();
  return <p>at {location.pathname}{location.search} from {location.state?.from || "-"}</p>;
};

const renderAt = (path, session) => {
  const store = configureStore(session ? { session } : {});
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/events/new" element={<RequireAuth><p>create form</p></RequireAuth>} />
          <Route path="/login" element={<GuestOnly><Where /></GuestOnly>} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe("safeRedirectPath", () => {
  it("keeps in-app paths", () => {
    expect(safeRedirectPath("/events/new?x=1")).toBe("/events/new?x=1");
  });

  it("refuses anything that could leave the site", () => {
    ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "", undefined, null, "events"].forEach((from) =>
      expect(safeRedirectPath(from)).toBe("/")
    );
  });
});

describe("RequireAuth", () => {
  it("sends a logged-out visitor to login, remembering where they were going", () => {
    renderAt("/events/new");

    expect(screen.getByText("at /login from /events/new")).toBeTruthy();
  });

  it("shows the page to a logged-in user", () => {
    renderAt("/events/new", { currentUser: { id: 1 } });

    expect(screen.getByText("create form")).toBeTruthy();
  });
});

describe("GuestOnly", () => {
  it("sends a logged-in user to where they came from", () => {
    const store = configureStore({ session: { currentUser: { id: 1 } } });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: "/events/new" } }]}>
          <Routes>
            <Route path="/login" element={<GuestOnly><p>login form</p></GuestOnly>} />
            <Route path="*" element={<Where />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/at \/events\/new/)).toBeTruthy();
  });

  it("sends a logged-in user home when there's nowhere safe to go back to", () => {
    const store = configureStore({ session: { currentUser: { id: 1 } } });
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[{ pathname: "/login", state: { from: "//evil.com" } }]}>
          <Routes>
            <Route path="/login" element={<GuestOnly><p>login form</p></GuestOnly>} />
            <Route path="*" element={<Where />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText(/^at \/ /)).toBeTruthy();
  });

  it("shows the login form to a visitor", () => {
    renderAt("/login");

    expect(screen.getByText(/at \/login/)).toBeTruthy();
  });
});
