import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import configureStore from "../../store/store";
import SessionForm from "./session_form";
import LoginFormContainer from "./login_form_container";

const base = { email: "", password: "", first_name: "", last_name: "" };
const renderForm = (props) => render(
  <MemoryRouter>
    <SessionForm information={base} errors={[]} removeErrors={vi.fn()} processForm={vi.fn()} navLink={null} {...props} />
  </MemoryRouter>
);

describe("SessionForm", () => {
  it("labels every field and submits what was typed", () => {
    const processForm = vi.fn();
    renderForm({ formType: "Sign up", processForm });

    fireEvent.change(screen.getByLabelText("First name"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Last name"), { target: { value: "Diaz" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ana@example.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret12" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign up" }));

    expect(processForm).toHaveBeenCalledWith({ first_name: "Ana", last_name: "Diaz", email: "ana@example.com", password: "secret12" });
  });

  it("logs straight into the demo account", () => {
    const processForm = vi.fn();
    renderForm({ formType: "Log in", processForm });

    fireEvent.click(screen.getByRole("button", { name: "Try the demo" }));

    expect(processForm).toHaveBeenCalledWith({ email: "demo@user.com", password: "demouser" });
  });

  it("shows the server's errors as an alert", () => {
    renderForm({ formType: "Log in", errors: ["Invalid email/password combination"] });

    expect(screen.getByRole("alert").textContent).toContain("Invalid email/password combination");
  });

  it("explains a session that ended elsewhere, but not on a normal visit", () => {
    const at = (session) => render(
      <Provider store={configureStore({ session })}><MemoryRouter><LoginFormContainer /></MemoryRouter></Provider>
    );

    at({ currentUser: null, expired: true });
    expect(screen.getByText("Your session ended. Please log in again.")).toBeTruthy();
  });

  it("doesn't show the session notice by default", () => {
    render(<Provider store={configureStore()}><MemoryRouter><LoginFormContainer /></MemoryRouter></Provider>);

    expect(screen.queryByText("Your session ended. Please log in again.")).toBeNull();
  });
});
