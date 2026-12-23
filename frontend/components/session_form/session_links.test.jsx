import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route, useLocation } from "react-router-dom";
import configureStore from "../../store/store";
import LoginFormContainer from "./login_form_container";
import SignupFormContainer from "./signup_contain";

const Where = () => { const l = useLocation(); return <p>at {l.pathname} from {l.state?.from || "-"}</p>; };

const renderAt = (pathname, element) => render(
  <Provider store={configureStore()}>
    <MemoryRouter initialEntries={[{ pathname, state: { from: "/events?category=music" } }]}>
      <Routes>
        <Route path={pathname} element={element} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  </Provider>
);

describe("switching between log in and sign up", () => {
  it("keeps where the visitor was going when they choose sign up", () => {
    renderAt("/login", <LoginFormContainer />);

    fireEvent.click(screen.getByRole("link", { name: "Sign up" }));

    expect(screen.getByText("at /signup from /events?category=music")).toBeTruthy();
  });

  it("keeps it when they switch back to log in", () => {
    renderAt("/signup", <SignupFormContainer />);

    fireEvent.click(screen.getByRole("link", { name: "Log in" }));

    expect(screen.getByText("at /login from /events?category=music")).toBeTruthy();
  });
});
